import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import crypto from 'crypto';
import path from 'path';
import { storage } from './db';

const ALLOWED: Record<string, { mime: string; test: (b: Buffer) => boolean }> = {
    jpg: { mime: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
    jpeg: { mime: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
    png: { mime: 'image/png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
    gif: { mime: 'image/gif', test: (b) => ['GIF87a', 'GIF89a'].includes(b.subarray(0, 6).toString('ascii')) },
    webp: { mime: 'image/webp', test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
};

const extensionOf = (fileName: string) => path.extname(fileName).slice(1).toLowerCase();

// Keep only safe characters for the stored file name.
const sanitize = (name: string): string =>
    path.parse(path.basename(name)).name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80) || 'anh';

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (extensionOf(file.originalname) in ALLOWED) cb(null, true);
    else cb(new Error('Chỉ nhận ảnh JPG, PNG, GIF hoặc WebP.'));
};

// New photos in one save. They sit in memory together, so keep this small.
export const MAX_NEW_PHOTOS = 10;

// Files are kept in memory only long enough to check and send them to Supabase Storage.
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024, fields: 10, files: MAX_NEW_PHOTOS },
});

// The extension can lie: check the file's first bytes.
export const isRealImage = (file: Express.Multer.File): boolean => {
    const kind = ALLOWED[extensionOf(file.originalname)];
    return Boolean(kind && kind.test(file.buffer));
};

// Upload a checked image to the bucket; returns its path, e.g. uploads/piston-ab12cd34.webp.
export const saveImage = async (file: Express.Multer.File): Promise<string> => {
    const ext = extensionOf(file.originalname);
    const base = sanitize(file.originalname);
    const storagePath = `uploads/${base}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const { error } = await storage.upload(storagePath, file.buffer, {
        contentType: ALLOWED[ext].mime,
        cacheControl: '31536000',
        upsert: false,
    });
    if (error) throw new Error(`upload photo: ${error.message}`);
    return storagePath;
};

export default upload;
