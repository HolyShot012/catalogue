import express, { Express, NextFunction, Request, Response } from 'express';
import path from 'path';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const cors = require('cors');
import itemsRouter from './routers/items';
import contactRouter from './routers/contact';
import { ROOT } from './paths';
import { listCategories } from './model/model';
import { ALLOWED_ORIGINS, IS_PRODUCTION, login, logout, me, rateLimit, securityHeaders } from './security';

const port = Number(process.env.PORT) || 3000;

const app: Express = express();
// Behind a host's proxy (Render, etc.) the real client IP and https come from
// X-Forwarded-* headers. Needed for the login rate limit and secure cookies.
app.set('trust proxy', process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : IS_PRODUCTION ? 1 : false);
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));
// Only the website's own addresses may call the API from a browser.
app.use(cors({ origin: ALLOWED_ORIGINS }));

// Admin dashboard (static page + script; data only after login)
app.use('/admin', express.static(path.join(ROOT, 'admin'), { index: false }));
app.get('/', (_req: Request, res: Response) => {
    res.sendFile(path.join(ROOT, 'admin', 'index.html'), (err) => {
        if (err) {
            console.error(`Error serving index.html: ${err.message}`);
            res.status(500).json({
                result: 'error',
                errors: [{ status: 500, title: 'Server Error', details: 'Failed to load admin dashboard' }]
            });
        }
    });
});

// Default photo for products without one (real photos are in Supabase Storage)
app.use('/upload', express.static(path.join(ROOT, 'upload')));

// Login for the admin dashboard
app.post('/api/auth/login', ...login);
app.post('/api/auth/logout', logout);
app.get('/api/auth/me', me);

// API routes (file uploads are handled inside the items router)
app.use('/api/items', itemsRouter);
app.use(
    '/api/contact',
    rateLimit({ windowMs: 10 * 60 * 1000, max: 30, message: 'Quá nhiều yêu cầu, vui lòng thử lại sau.' }),
    contactRouter,
);
app.get('/api/categories', async (_req: Request, res: Response) => {
    res.json({ result: 'ok', data: await listCategories() });
});

// Unknown API paths and unexpected errors: short JSON answers, no stack traces.
app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ result: 'error', errors: [{ status: 404, title: 'Not Found', details: 'Not found' }] });
});
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ result: 'error', errors: [{ status: 500, title: 'Server Error', details: 'Lỗi máy chủ.' }] });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
