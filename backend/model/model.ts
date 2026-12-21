import { SEED_PRODUCTS, productPhotos } from './products';

interface QueryParams {
    offset?: number;
    limit?: number;
    sort?: {
        field: string;
        order: 'asc' | 'desc';
    };
    filter?: {
        field: string;
        value: string | number | (string | number)[];
    }[];
}

interface Item {
    id: number;
    name: string;
    description: string;
    category?: string;
    image: string;
    // Extra photos shown in the product page gallery (file names like image).
    images?: string[];
    // Highlighted products ("Sản phẩm đặc biệt"), listed first.
    featured?: boolean;
}

interface ItemResponse {
    result: string;
    data: Item[];
    total: number;
    offset: number;
    limit: number;
}

const DEFAULT_IMAGE = 'temp.webp';

// Starting catalogue: the company's real product groups (model/products.ts).
// Still kept in memory, so admin changes are lost when the server restarts.
let mockData: Item[] = SEED_PRODUCTS.map((p, i) => {
    const photos = productPhotos(p.photoPrefix, p.firstPhoto);
    return {
        id: i + 1,
        name: p.name,
        description: p.description,
        category: p.category,
        image: photos[0] ?? DEFAULT_IMAGE,
        images: photos,
        featured: p.featured ?? false,
    };
});

let nextId = mockData.length + 1;

const getItems = (params: QueryParams): ItemResponse => {
    let result = [...mockData];

    if (params.filter) {
        result = result.filter(item =>
            params.filter!.every(filter => {
                const fieldValue = item[filter.field as keyof Item];
                if (Array.isArray(filter.value)) {
                    return filter.value.includes(fieldValue as string | number);
                }
                return fieldValue === filter.value;
            })
        );
    }

    // Total after filtering, so pagination matches what the client can page through
    const total = result.length;

    if (params.sort) {
        const { field, order } = params.sort;
        result.sort((a, b) => {
            const aValue = a[field as keyof Item];
            const bValue = b[field as keyof Item];

            // Handle undefined values: undefined sorts after defined values
            if (aValue === undefined && bValue === undefined) return 0;
            if (aValue === undefined) return 1; // a comes after b
            if (bValue === undefined) return -1; // b comes after a

            // Both values are defined, proceed with comparison
            if (aValue < bValue) return order === 'asc' ? -1 : 1;
            if (aValue > bValue) return order === 'asc' ? 1 : -1;
            return 0;
        });
    }

    const offset = params.offset || 0;
    const limit = params.limit || 10;
    if (offset >= 0) {
        result = result.slice(offset, offset + limit);
    }

    return {
        result: 'ok',
        data: result,
        total,
        offset: offset,
        limit: limit
    };
};

// Items store only the file name; strip any URL or /upload/ prefix a client sent back.
const toFileName = (image: string): string => {
    const name = image.split('/').pop() || '';
    return name.split('?')[0];
};

const createItem = (name: string, description: string, category: string | undefined, image?: string): Item => {
    const newItem: Item = {
        id: nextId++,
        name,
        description,
        category: category || undefined,
        image: (image && toFileName(image)) || DEFAULT_IMAGE
    };
    mockData.push(newItem);
    return newItem;
};

const updateItem = (
    id: number,
    { name, description, category, image }: { name: string; description: string; category?: string; image?: string }
): Item | null => {
    const index = mockData.findIndex(i => i.id === id);
    if (index === -1) {
        return null;
    }

    const cleanImage = image ? toFileName(image) : undefined;
    mockData[index] = {
        ...mockData[index],
        id,
        name,
        description,
        category: category !== undefined ? category : mockData[index].category,
        image: cleanImage || mockData[index].image
    };
    return mockData[index];
};

const deleteItemById = (id: number): boolean => {
    const index = mockData.findIndex(i => i.id === id);
    if (index === -1) {
        return false;
    }
    mockData = mockData.filter(i => i.id !== id);
    return true;
};

export { Item, QueryParams, createItem, updateItem, deleteItemById, getItems };