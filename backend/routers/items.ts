import express, { Request, Response, NextFunction } from 'express';
import { validateItem, validateQueryParams } from '../middleware';
import {
    createItem,
    deleteItemById,
    getAdminItem,
    getAllItems,
    getItem,
    getItems,
    ItemInput,
    QueryParams,
    removeUnusedFiles,
    updateItem,
} from '../model/model';
import multer from 'multer';
import upload, { isRealImage, MAX_NEW_PHOTOS, saveImage } from '../upload';
import { requireAdmin } from '../security';

const router = express.Router();

const sendError = (res: Response, status: number, title: string, details: string) =>
    res.status(status).json({ result: 'error', errors: [{ status, title, details }] });

const parseId = (req: Request): number | null => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const MAX_PHOTOS = 30;

const uploadErrorText = (err: unknown): string => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') return 'Mỗi ảnh tối đa 5MB.';
        if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
            return `Mỗi lần lưu chỉ thêm được tối đa ${MAX_NEW_PHOTOS} ảnh.`;
        }
    }
    return err instanceof Error ? err.message : String(err);
};

// Run multer only for multipart requests, and turn its errors into a 400.
const optionalUpload = (req: Request, res: Response, next: NextFunction) => {
    if (!req.headers['content-type']?.startsWith('multipart/form-data')) return next();
    upload.array('files', MAX_NEW_PHOTOS)(req, res, (err: unknown) => {
        if (err) return sendError(res, 400, 'Bad Request', uploadErrorText(err));
        // The extension can lie; check each file's first bytes.
        if (!newFiles(req).every(isRealImage)) {
            return sendError(res, 400, 'Bad Request', 'File không phải là hình ảnh hợp lệ.');
        }
        next();
    });
};

const newFiles = (req: Request) => (req.files as Express.Multer.File[] | undefined) ?? [];

const asBoolean = (value: unknown): boolean | undefined =>
    value === undefined ? undefined : value === true || value === 'true';

// The "photos" field is a JSON list in display order, cover first. Each entry is
// the stored path of a photo the product already has, or "new:<n>" for the n-th
// uploaded file. Returns null when the list is not valid, undefined when absent.
const parsePhotos = (req: Request, existing: string[]): string[] | null | undefined => {
    const fileCount = newFiles(req).length;
    if (req.body?.photos === undefined) return fileCount ? null : undefined;
    let list: unknown;
    try {
        list = JSON.parse(String(req.body.photos));
    } catch {
        return null;
    }
    if (!Array.isArray(list) || list.length > MAX_PHOTOS || new Set(list).size !== list.length) return null;
    const allowed = new Set([...existing, ...newFiles(req).map((_, i) => `new:${i}`)]);
    if (!list.every((entry) => typeof entry === 'string' && allowed.has(entry))) return null;
    // Every uploaded file must have a place, or it would be stored and never shown.
    if (list.filter((entry) => !existing.includes(entry)).length !== fileCount) return null;
    return list;
};

// Store the new photos, then save the product. If anything fails, take the new files back out.
const saveWithPhotos = async <T>(req: Request, photos: string[] | undefined, save: (input: ItemInput) => Promise<T>) => {
    const { name, description, category } = req.body;
    const stored: string[] = [];
    try {
        for (const file of newFiles(req)) stored.push(await saveImage(file));
        return await save({
            name: name.trim(),
            description,
            category,
            published: asBoolean(req.body.published),
            featured: asBoolean(req.body.featured),
            photos: photos?.map((entry) => (entry.startsWith('new:') ? stored[Number(entry.slice(4))] : entry)),
        });
    } catch (err) {
        await removeUnusedFiles(stored).catch((e) => console.error('Could not clean up photos:', e));
        throw err;
    }
};

router.get('/', validateQueryParams, async (req: Request & { queryParams?: QueryParams }, res: Response) => {
    // An empty page is a valid answer (e.g. a category with no items), not a 404.
    res.json(await getItems(req.queryParams!));
});

// Everything, hidden products included, for the admin dashboard. Must stay above "/:id".
router.get('/all', requireAdmin, async (_req: Request, res: Response) => {
    res.json({ result: 'ok', data: await getAllItems() });
});

router.get('/:id', async (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    const item = await getItem(id);
    if (!item) return sendError(res, 404, 'Not Found', 'Item not found');
    res.json({ result: 'ok', message: 'Item found successfully', item });
});

router.post('/', requireAdmin, optionalUpload, validateItem, async (req: Request, res: Response) => {
    const photos = parsePhotos(req, []);
    if (photos === null) return sendError(res, 400, 'Validation Error', 'Danh sách ảnh không hợp lệ.');

    const newItem = await saveWithPhotos(req, photos, createItem);
    res.status(201).json({ result: 'ok', message: 'Item added successfully', newItem });
});

router.put('/:id', requireAdmin, optionalUpload, validateItem, async (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    const current = await getAdminItem(id);
    if (!current) return sendError(res, 404, 'Not Found', 'Item not found');
    const photos = parsePhotos(req, current.photos.map((p) => p.path));
    if (photos === null) {
        return sendError(res, 400, 'Validation Error', 'Danh sách ảnh đã thay đổi. Vui lòng tải lại trang và thử lại.');
    }

    const updatedItem = await saveWithPhotos(req, photos, (input) => updateItem(id, input));
    if (!updatedItem) return sendError(res, 404, 'Not Found', 'Item not found');
    res.json({ result: 'ok', message: 'Item updated successfully', updatedItem });
});

router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    if (!(await deleteItemById(id))) return sendError(res, 404, 'Not Found', 'Item not found');
    res.json({ result: 'ok', message: 'Item deleted successfully' });
});

export default router;
