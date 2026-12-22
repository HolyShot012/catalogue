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

// What the admin page sees: hidden products too, and the stored path of each photo.
export interface AdminItem extends Item {
    published: boolean;
    photos: { path: string; url: string }[];
}

export interface ItemInput {
    name: string;
    description: string;
    // '' clears the category, undefined leaves it as it is.
    category?: string;
    published?: boolean;
    featured?: boolean;
    // Every photo's storage path in order, cover first. undefined leaves them as they are.
    photos?: string[];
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
    'id, name, description, featured, published, categories(name), product_images(storage_path, position)';

interface ProductRow {
    id: number;
    name: string;
    description: string;
    featured: boolean;
    published: boolean;
    categories: { name: string } | null;
    product_images: { storage_path: string; position: number }[];
}

const photoPaths = (row: ProductRow): string[] =>
    [...row.product_images].sort((a, b) => a.position - b.position).map((img) => img.storage_path);

const toItem = (row: ProductRow): Item => {
    const images = photoPaths(row).map(publicImageUrl);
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

const toAdminItem = (row: ProductRow): AdminItem => ({
    ...toItem(row),
    published: row.published,
    photos: photoPaths(row).map((path) => ({ path, url: publicImageUrl(path) })),
});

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

// ---------------------------------------------------------------- admin
// Every product, hidden ones included, in the website's order.
export const getAllItems = async (): Promise<AdminItem[]> => {
    const rows = check(
        await db.from('products').select(PRODUCT_COLUMNS).order('featured', { ascending: false }).order('id'),
        'list all products',
    );
    return (rows as unknown as ProductRow[]).map(toAdminItem);
};

export const getAdminItem = async (id: number): Promise<AdminItem | null> => {
    const row = checkMaybe(await db.from('products').select(PRODUCT_COLUMNS).eq('id', id).maybeSingle(), 'get product');
    return row ? toAdminItem(row as unknown as ProductRow) : null;
};

// Delete photo files that no product uses any more (one file may be shared).
export const removeUnusedFiles = async (paths: string[]): Promise<void> => {
    if (!paths.length) return;
    const stillUsed = new Set(
        check(await db.from('product_images').select('storage_path').in('storage_path', paths), 'check photos').map(
            (r) => r.storage_path,
        ),
    );
    const unused = paths.filter((p) => !stillUsed.has(p));
    if (!unused.length) return;
    const { error } = await storage.remove(unused);
    if (error) console.error('Could not delete photo files:', error.message);
};

// Make the product's photos exactly this list, in this order.
const setPhotos = async (productId: number, paths: string[]): Promise<void> => {
    const current = check(
        await db.from('product_images').select('storage_path').eq('product_id', productId),
        'list photos',
    ).map((r) => r.storage_path as string);
    const removed = current.filter((p) => !paths.includes(p));
    if (removed.length) {
        run(
            await db.from('product_images').delete().eq('product_id', productId).in('storage_path', removed),
            'remove photos',
        );
    }
    // One statement, so positions can swap without breaking the unique (product, position) rule.
    if (paths.length) {
        run(
            await db.from('product_images').upsert(
                paths.map((storage_path, position) => ({ product_id: productId, storage_path, position })),
                { onConflict: 'product_id,storage_path' },
            ),
            'save photos',
        );
    }
    await removeUnusedFiles(removed);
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

export const createItem = async (input: ItemInput): Promise<AdminItem> => {
    const row = check(
        await db
            .from('products')
            .insert({
                name: input.name,
                description: input.description,
                category_id: await categoryIdByName(input.category),
                slug: await uniqueSlug(input.name),
                published: input.published ?? true,
                featured: input.featured ?? false,
            })
            .select('id')
            .single(),
        'create product',
    );
    if (input.photos?.length) {
        try {
            await setPhotos(row.id, input.photos);
        } catch (err) {
            // Do not leave a half-made product behind; the admin can simply try again.
            await db.from('products').delete().eq('id', row.id);
            throw err;
        }
    }
    return (await getAdminItem(row.id))!;
};

export const updateItem = async (id: number, input: ItemInput): Promise<AdminItem | null> => {
    const changes: Record<string, unknown> = {
        name: input.name,
        description: input.description,
        slug: await uniqueSlug(input.name, id),
    };
    if (input.category !== undefined) changes.category_id = await categoryIdByName(input.category);
    if (input.published !== undefined) changes.published = input.published;
    if (input.featured !== undefined) changes.featured = input.featured;

    const updated = check(await db.from('products').update(changes).eq('id', id).select('id'), 'update product');
    if (updated.length === 0) return null;
    if (input.photos) await setPhotos(id, input.photos);
    return getAdminItem(id);
};

export const deleteItemById = async (id: number): Promise<boolean> => {
    const images = check(await db.from('product_images').select('storage_path').eq('product_id', id), 'list photos');
    const deleted = check(await db.from('products').delete().eq('id', id).select('id'), 'delete product');
    if (deleted.length === 0) return false;
    // The database rows went with the product; now the files.
    await removeUnusedFiles(images.map((i) => i.storage_path));
    return true;
};
