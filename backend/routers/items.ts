import express, { Request, Response, NextFunction } from 'express';
import { validateItem, validateQueryParams } from '../middleware';
import { createItem, deleteItemById, getItem, getItems, QueryParams, updateItem } from '../model/model';
import upload, { isRealImage, saveImage } from '../upload';
import { requireAdmin } from '../security';

const router = express.Router();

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
        // The extension can lie; check the file's first bytes.
        if (req.file && !isRealImage(req.file)) {
            return sendError(res, 400, 'Bad Request', 'File không phải là hình ảnh hợp lệ.');
        }
        next();
    });
};

// Store the uploaded photo (if any) only after the form passed validation.
const uploadedImagePath = async (req: Request) =>
    req.file ? saveImage(req.file, typeof req.body?.image === 'string' ? req.body.image : undefined) : undefined;

router.get('/', validateQueryParams, async (req: Request & { queryParams?: QueryParams }, res: Response) => {
    // An empty page is a valid answer (e.g. a category with no items), not a 404.
    res.json(await getItems(req.queryParams!));
});

router.get('/:id', async (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    const item = await getItem(id);
    if (!item) return sendError(res, 404, 'Not Found', 'Item not found');
    res.json({ result: 'ok', message: 'Item found successfully', item });
});

router.post('/', requireAdmin, optionalUpload, validateItem, async (req: Request, res: Response) => {
    const { name, description, category } = req.body;
    const newItem = await createItem(name.trim(), description, category || undefined, await uploadedImagePath(req));
    res.status(201).json({ result: 'ok', message: 'Item added successfully', newItem });
});

router.put('/:id', requireAdmin, optionalUpload, validateItem, async (req: Request, res: Response) => {
    const id = parseId(req);
    if (id === null) return sendError(res, 400, 'Bad Request', 'Invalid ID');

    const { name, description, category } = req.body;
    const updatedItem = await updateItem(id, {
        name: name.trim(),
        description,
        category,
        imagePath: await uploadedImagePath(req),
    });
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
