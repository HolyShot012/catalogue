import express, { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { ROOT } from '../paths';
import { requireAdmin } from '../security';

const router = express.Router();

// Messages from the website's contact form are appended to this file.
const DATA_DIR = path.join(ROOT, 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

interface ContactMessage {
    id: number;
    name: string;
    email: string;
    phone: string;
    message: string;
    createdAt: string;
}

const readMessages = async (): Promise<ContactMessage[]> => {
    try {
        return JSON.parse(await fs.readFile(MESSAGES_FILE, 'utf8'));
    } catch {
        return [];
    }
};

const str = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

router.post('/', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = str(body.name, 100);
    const email = str(body.email, 200);
    const phone = str(body.phone, 30);
    const message = str(body.message, 2000);

    if (!name || !message || (!email && !phone)) {
        return res.status(400).json({
            result: 'error',
            errors: [{ status: 400, title: 'Validation Error', details: 'Vui lòng nhập họ tên, lời nhắn và email hoặc số điện thoại.' }]
        });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            result: 'error',
            errors: [{ status: 400, title: 'Validation Error', details: 'Địa chỉ email không hợp lệ.' }]
        });
    }

    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        const messages = await readMessages();
        const entry: ContactMessage = {
            id: (messages.at(-1)?.id ?? 0) + 1,
            name, email, phone, message,
            createdAt: new Date().toISOString(),
        };
        messages.push(entry);
        await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
        console.log(`New contact message #${entry.id} from ${name}`);
        res.status(201).json({ result: 'ok', message: 'Message received' });
    } catch (err) {
        console.error('Failed to save contact message:', err);
        res.status(500).json({
            result: 'error',
            errors: [{ status: 500, title: 'Server Error', details: 'Không thể gửi tin nhắn, vui lòng thử lại.' }]
        });
    }
});

// List received messages (newest first) for the admin dashboard.
router.get('/', requireAdmin, async (_req: Request, res: Response) => {
    const messages = await readMessages();
    res.json({ result: 'ok', data: messages.reverse() });
});

export default router;
