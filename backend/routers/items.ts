import express, { Request, Response, NextFunction } from 'express';
import { validateItem, validateQueryParams } from '../middleware';
import { createItem, deleteItemById, getItems, Item, QueryParams, updateItem } from '../model/model';
import fs from 'fs';
import upload from '../upload';
import { isRealImage, requireAdmin } from '../security';

const router = express.Router();

// Images are returned as paths relative to the server (/upload/<file>), so the
// same response works from the admin page, the Vite dev proxy and production.
const withImageUrl = (item: Item) => ({
    ...item,
    image: `/upload/${item.image}`,
    images: (item.images ?? []).map((img) => `/upload/${img}`),
});

const sendError = (res: Response, status: number, title: string, details: string) =>
    res.status(status).json({ result: 'error', errors: [{ status, title, details }] });

const parseId = (req: Request): number | null => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : null;
};

// Run multer only for multipart requests, and turn its errors into a 400.
const optionalUpload = (req: Request, res: Response, next: NextFunction) => {
    if (!req.headers['content-type']?.startsWith('multipart/form-data')) return next();
    upload.single('imageFile')(req, res, (err: unknown) => {
        if (err) {
            const message = err instanceof Error ? err.message : String(err);
            return sendError(res, 400, 'Bad Request', 'Error processing file upload: ' + message);
        }
        // The extension can lie; check the file's first bytes and drop anything that isn't an image.
        if (req.file && !isRealImage(req.file.path)) {
            fs.rmSync(req.file.path, { force: true });
            return sendError(res, 400, 'Bad Request', 'File không phải là hình ảnh hợp lệ.');
        }
        next();
    });
};

router.get('/', validateQueryParams, (req: Request & { queryParams?: QueryParams }, res: Response) => {
    const result = getItems(req.queryParams!);
    // An empty page is a valid answer (e.g. a category with no items), not a 404.
    res.json({ ...result, data: result.data.map(withImageUrl) });
});

router.get('/:id', (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    const item = getItems({ limit: 1, filter: [{ field: 'id', value: id }] }).data[0];
    if (!item) return sendError(res, 404, 'Not Found', 'Item not found');

    res.json({ result: 'ok', message: 'Item found successfully', item: withImageUrl(item) });
});

router.post('/', requireAdmin, optionalUpload, validateItem, (req: Request, res: Response) => {
    const { name, description, category, image } = req.body;
    // Use the name multer actually saved the file under.
    const newImage = req.file ? req.file.filename : image;

    const newItem = createItem(name, description, category, newImage);
    res.status(201).json({ result: 'ok', message: 'Item added successfully', newItem: withImageUrl(newItem) });
});

router.put('/:id', requireAdmin, optionalUpload, validateItem, (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    const { name, description, category, image } = req.body;
    const newImage = req.file ? req.file.filename : image;

    const updatedItem = updateItem(id, { name, description, category, image: newImage });
    if (!updatedItem) return sendError(res, 404, 'Not Found', 'Item not found');

    res.json({ result: 'ok', message: 'Item updated successfully', updatedItem: withImageUrl(updatedItem) });
});

router.delete('/:id', requireAdmin, (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    if (!deleteItemById(id)) return sendError(res, 404, 'Not Found', 'Item not found');
    res.json({ result: 'ok', message: 'Item deleted successfully' });
});

export default router;
