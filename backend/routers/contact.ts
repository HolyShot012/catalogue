import express, { Request, Response } from 'express';
import { check, db, run } from '../db';
import { requireAdmin } from '../security';

const router = express.Router();

const str = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const validationError = (res: Response, details: string) =>
    res.status(400).json({ result: 'error', errors: [{ status: 400, title: 'Validation Error', details }] });

// Message from the website's contact form.
router.post('/', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = str(body.name, 100);
    const email = str(body.email, 200);
    const phone = str(body.phone, 30);
    const message = str(body.message, 2000);

    if (!name || !message || (!email && !phone)) {
        return validationError(res, 'Vui lòng nhập họ tên, lời nhắn và email hoặc số điện thoại.');
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return validationError(res, 'Địa chỉ email không hợp lệ.');
    }

    const { error } = await db.from('contact_messages').insert({ name, email: email || null, phone: phone || null, message });
    if (error) {
        console.error('Failed to save contact message:', error.message);
        return res.status(500).json({
            result: 'error',
            errors: [{ status: 500, title: 'Server Error', details: 'Không thể gửi tin nhắn, vui lòng thử lại.' }],
        });
    }
    res.status(201).json({ result: 'ok', message: 'Message received' });
});

// Received messages, newest first, for the admin dashboard.
router.get('/', requireAdmin, async (_req: Request, res: Response) => {
    const rows = check(
        await db
            .from('contact_messages')
            .select('id, name, email, phone, message, created_at, read_at')
            .order('created_at', { ascending: false })
            .limit(500),
        'list messages',
    );
    res.json({
        result: 'ok',
        data: rows.map((m) => ({ ...m, createdAt: m.created_at, readAt: m.read_at })),
    });
});

// Mark a message as read.
router.post('/:id/read', requireAdmin, async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return validationError(res, 'Invalid ID');
    run(await db.from('contact_messages').update({ read_at: new Date().toISOString() }).eq('id', id), 'mark read');
    res.json({ result: 'ok' });
});

export default router;
