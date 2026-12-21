import multer, { StorageEngine, FileFilterCallback } from 'multer';
import { Request } from 'express';
import fs from 'fs';
import path from 'path';
import { ROOT } from './paths';

// Absolute path so it matches the folder server.ts serves at /upload,
// no matter which directory the server is started from.
export const UPLOAD_DIR = path.join(ROOT, 'upload');

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

// Keep only safe characters so a name can never escape the upload folder.
const sanitize = (name: string): string =>
    path.basename(name).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);

const storage: StorageEngine = multer.diskStorage({
    destination: (_req, _file, cb) => {
        fs.mkdir(UPLOAD_DIR, { recursive: true }, (err) => {
            if (err) {
                return cb(new Error(`Failed to create upload directory: ${err.message}`), UPLOAD_DIR);
            }
            cb(null, UPLOAD_DIR);
        });
    },
    filename: (req: Request, file, cb) => {
        const extension = path.extname(file.originalname).slice(1).toLowerCase();
        // Optional custom name from the form field "image" (with or without extension).
        const requested = typeof req.body?.image === 'string' && req.body.image.trim()
            ? path.parse(req.body.image.trim()).name
            : path.parse(file.originalname).name;
        const base = sanitize(requested) || 'item';
        cb(null, `${base}-${Date.now()}.${extension}`);
    }
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const extension = path.extname(file.originalname).slice(1).toLowerCase();
    cb(null, ALLOWED_EXTENSIONS.includes(extension));
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        fields: 10,
        files: 1,
    }
});

export default upload;
