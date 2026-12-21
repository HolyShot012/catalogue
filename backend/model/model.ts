import { check, checkMaybe, db, run, publicImageUrl, slugify, storage } from '../db';

// Products, categories and photos are stored in Supabase (see
// supabase/migrations). The API keeps the same shape it had before, so the
// website and the admin page did not need to change.

export interface QueryParams {
    offset?: number;
    limit?: number;
    sort?: { field: string; order: 'asc' | 'desc' };
    // Category names to show (any of them).
    categories?: string[];
    // Text to look for in the product name.
    search?: string;
}

export interface Item {
    id: number;
    name: string;
    description: string;
    category?: string;
    // Cover photo URL, then every photo URL in order (cover first).
    image: string;
    images: string[];
    featured: boolean;
}

export interface ItemResponse {
    result: 'ok';
    data: Item[];
    total: number;
    offset: number;
    limit: number;
}

// Shown when a product has no photo yet (served by this backend).
export const DEFAULT_IMAGE = '/upload/temp.webp';

const SORTABLE = new Set(['id', 'name', 'created_at', 'updated_at']);

const PRODUCT_COLUMNS =
    'id, name, description, featured, categories(name), product_images(storage_path, position)';

interface ProductRow {
    id: number;
    name: string;
    description: string;
    featured: boolean;
    categories: { name: string } | null;
    product_images: { storage_path: string; position: number }[];
}

const toItem = (row: ProductRow): Item => {
    const images = [...row.product_images]
        .sort((a, b) => a.position - b.position)
        .map((img) => publicImageUrl(img.storage_path));
    return {
        id: row.id,
        name: row.name,
        description: row.description,
        category: row.categories?.name,
        image: images[0] ?? DEFAULT_IMAGE,
        images,
        featured: row.featured,
    };
};

// ---------------------------------------------------------------- categories
export const listCategories = async (): Promise<string[]> => {
    const rows = check(
        await db.from('categories').select('name').order('sort_order').order('name'),
        'list categories',
    );
    return rows.map((r) => r.name);
};

const categoryIdByName = async (name?: string): Promise<number | null> => {
    if (!name) return null;
    const row = checkMaybe(await db.from('categories').select('id').eq('name', name).maybeSingle(), 'find category');
    if (!row) throw new Error(`Unknown category: ${name}`);
    return row.id;
};

// ---------------------------------------------------------------- products
export const getItems = async (params: QueryParams): Promise<ItemResponse> => {
    const offset = params.offset ?? 0;
    const limit = params.limit ?? 10;

    // !inner turns the category join into a filter when categories are given.
    const columns = params.categories?.length
        ? PRODUCT_COLUMNS.replace('categories(name)', 'categories!inner(name)')
        : PRODUCT_COLUMNS;
    let query = db.from('products').select(columns, { count: 'exact' }).eq('published', true);

    if (params.categories?.length) query = query.in('categories.name', params.categories);
    if (params.search) query = query.ilike('name', `%${params.search.replace(/[%_\\]/g, '\\$&')}%`);

    if (params.sort && SORTABLE.has(params.sort.field)) {
        query = query.order(params.sort.field, { ascending: params.sort.order === 'asc' });
    } else {
        // Default: featured products first, then oldest first (the catalogue's order).
        query = query.order('featured', { ascending: false }).order('id');
    }

    const { data, count, error } = await query.range(offset, offset + limit - 1);
    if (error) throw new Error(`list products: ${error.message}`);
    return {
        result: 'ok',
        data: (data as unknown as ProductRow[]).map(toItem),
        total: count ?? 0,
        offset,
        limit,
    };
};

export const getItem = async (id: number): Promise<Item | null> => {
    const row = checkMaybe(
        await db.from('products').select(PRODUCT_COLUMNS).eq('id', id).eq('published', true).maybeSingle(),
        'get product',
    );
    return row ? toItem(row as unknown as ProductRow) : null;
};

// A unique slug for the name: "piston-xe-tai", or "piston-xe-tai-2" when taken.
const uniqueSlug = async (name: string, exceptId?: number): Promise<string> => {
    const base = slugify(name) || 'san-pham';
    let query = db.from('products').select('slug').like('slug', `${base}%`);
    if (exceptId) query = query.neq('id', exceptId);
    const taken = new Set(check(await query, 'check slug').map((r) => r.slug));
    if (!taken.has(base)) return base;
    for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
};

export const createItem = async (
    name: string,
    description: string,
    category: string | undefined,
    imagePath?: string,
): Promise<Item> => {
    const row = check(
        await db
            .from('products')
            .insert({
                name,
                description,
                category_id: await categoryIdByName(category),
                slug: await uniqueSlug(name),
            })
            .select('id')
            .single(),
        'create product',
    );
    if (imagePath) {
        run(await db.from('product_images').insert({ product_id: row.id, storage_path: imagePath, position: 0 }), 'add photo');
    }
    return (await getItem(row.id))!;
};

export const updateItem = async (
    id: number,
    { name, description, category, imagePath }: { name: string; description: string; category?: string; imagePath?: string },
): Promise<Item | null> => {
    const changes: Record<string, unknown> = { name, description, slug: await uniqueSlug(name, id) };
    if (category !== undefined) changes.category_id = await categoryIdByName(category || undefined);

    const updated = check(await db.from('products').update(changes).eq('id', id).select('id'), 'update product');
    if (updated.length === 0) return null;

    // A new photo becomes the cover; the others stay in the gallery.
    if (imagePath) {
        run(await db.rpc('add_cover_image', { p_product_id: id, p_storage_path: imagePath }), 'add cover photo');
    }
    return getItem(id);
};

export const deleteItemById = async (id: number): Promise<boolean> => {
    const images = check(await db.from('product_images').select('storage_path').eq('product_id', id), 'list photos');
    const deleted = check(await db.from('products').delete().eq('id', id).select('id'), 'delete product');
    if (deleted.length === 0) return false;

    // Remove photo files no other product uses (the database rows went with the product).
    const paths = images.map((i) => i.storage_path);
    if (paths.length) {
        const stillUsed = new Set(
            check(await db.from('product_images').select('storage_path').in('storage_path', paths), 'check photos').map(
                (r) => r.storage_path,
            ),
        );
        const unused = paths.filter((p) => !stillUsed.has(p));
        if (unused.length) {
            const { error } = await storage.remove(unused);
            if (error) console.error('Could not delete photo files:', error.message);
        }
    }
    return true;
};
