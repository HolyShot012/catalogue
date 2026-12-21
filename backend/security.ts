import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ROOT } from './paths';

// ---------------------------------------------------------------------------
// Settings (environment variables; locally they can live in backend/.env)
// ---------------------------------------------------------------------------
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Created with: yarn --cwd backend hash-password
const PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH ?? '';
// Website addresses allowed to call the API from a browser, comma-separated.
export const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://localhost:4173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const SESSION_COOKIE = 'dlp_admin';
const SESSION_HOURS = 8;

if (IS_PRODUCTION && !PASSWORD_HASH) {
    throw new Error('ADMIN_PASSWORD_HASH must be set in production (run: yarn --cwd backend hash-password).');
}
if (!PASSWORD_HASH) {
    console.warn('[security] ADMIN_PASSWORD_HASH is not set: admin login is disabled. Run: yarn --cwd backend hash-password');
}

// ---------------------------------------------------------------------------
// Passwords: scrypt with a random salt, stored as "scrypt$<salt>$<hash>"
// ---------------------------------------------------------------------------
export const hashPassword = (password: string): string => {
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(password, salt, 64);
    return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
};

const verifyPassword = (password: string, stored: string): boolean => {
    const [kind, saltB64, hashB64] = stored.split('$');
    if (kind !== 'scrypt' || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, 'base64');
    const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
};

// ---------------------------------------------------------------------------
// Sessions: random id in an HttpOnly cookie, kept in memory on the server.
// A restart logs everyone out, which is fine for one small admin team.
// ---------------------------------------------------------------------------
const sessions = new Map<string, number>(); // id -> expiry time (ms)

const readCookie = (req: Request, name: string): string | undefined => {
    for (const part of (req.headers.cookie ?? '').split(';')) {
        const [key, ...rest] = part.trim().split('=');
        if (key === name) return decodeURIComponent(rest.join('='));
    }
    return undefined;
};

const cookieAttributes = (maxAgeSeconds: number) =>
    [`Path=/`, `HttpOnly`, `SameSite=Strict`, `Max-Age=${maxAgeSeconds}`, IS_PRODUCTION ? 'Secure' : '']
        .filter(Boolean)
        .join('; ');

const currentSession = (req: Request): string | null => {
    const id = readCookie(req, SESSION_COOKIE);
    if (!id) return null;
    const expires = sessions.get(id);
    if (!expires || expires < Date.now()) {
        sessions.delete(id);
        return null;
    }
    return id;
};

export const isAdmin = (req: Request) => currentSession(req) !== null;

const sendError = (res: Response, status: number, title: string, details: string) =>
    res.status(status).json({ result: 'error', errors: [{ status, title, details }] });

// Requests that change data must come from our own pages, not from another
// site (defence against cross-site request forgery on top of SameSite).
const fromSameSite = (req: Request): boolean => {
    const site = req.headers['sec-fetch-site'];
    if (site) return site === 'same-origin' || site === 'none';
    const origin = req.headers.origin;
    if (!origin) return true; // non-browser clients (curl) send no Origin; they still need the cookie
    return origin === `${req.protocol}://${req.get('host')}`;
};

export const requireAdmin: RequestHandler = (req, res, next) => {
    if (!isAdmin(req)) return sendError(res, 401, 'Unauthorized', 'Vui lòng đăng nhập.');
    if (req.method !== 'GET' && req.method !== 'HEAD' && !fromSameSite(req)) {
        return sendError(res, 403, 'Forbidden', 'Yêu cầu không hợp lệ.');
    }
    next();
};

// ---------------------------------------------------------------------------
// Rate limiting: fixed window per client IP, kept in memory.
// ---------------------------------------------------------------------------
export const rateLimit = (options: { windowMs: number; max: number; message: string }): RequestHandler => {
    const hits = new Map<string, { count: number; resetAt: number }>();
    return (req, res, next) => {
        const now = Date.now();
        const key = req.ip ?? 'unknown';
        let entry = hits.get(key);
        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + options.windowMs };
            hits.set(key, entry);
        }
        entry.count++;
        if (hits.size > 10_000) {
            for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
        }
        if (entry.count > options.max) {
            res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
            return sendError(res, 429, 'Too Many Requests', options.message);
        }
        next();
    };
};

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.',
});

// ---------------------------------------------------------------------------
// Login API: POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
// ---------------------------------------------------------------------------
export const login: RequestHandler[] = [
    loginLimiter,
    (req, res) => {
        if (!fromSameSite(req)) return sendError(res, 403, 'Forbidden', 'Yêu cầu không hợp lệ.');
        if (!PASSWORD_HASH) return sendError(res, 503, 'Not Configured', 'Chưa cài đặt mật khẩu quản trị.');
        const password = typeof req.body?.password === 'string' ? req.body.password : '';
        if (!password || password.length > 200 || !verifyPassword(password, PASSWORD_HASH)) {
            return sendError(res, 401, 'Unauthorized', 'Mật khẩu không đúng.');
        }
        const id = crypto.randomBytes(32).toString('base64url');
        sessions.set(id, Date.now() + SESSION_HOURS * 3600 * 1000);
        res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${id}; ${cookieAttributes(SESSION_HOURS * 3600)}`);
        res.json({ result: 'ok' });
    },
];

export const logout: RequestHandler = (req, res) => {
    const id = currentSession(req);
    if (id) sessions.delete(id);
    res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; ${cookieAttributes(0)}`);
    res.json({ result: 'ok' });
};

export const me: RequestHandler = (req, res) => {
    res.json({ result: 'ok', loggedIn: isAdmin(req), configured: Boolean(PASSWORD_HASH) });
};

// ---------------------------------------------------------------------------
// Security headers for every response
// ---------------------------------------------------------------------------
export const securityHeaders = (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    // Product photos are shown on the website, which lives on another domain.
    res.setHeader('Cross-Origin-Resource-Policy', req.path.startsWith('/upload/') ? 'cross-origin' : 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (IS_PRODUCTION) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    // Neither the admin dashboard nor the API should appear in search results.
    if (!req.path.startsWith('/upload/')) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    // Only our own scripts and styles may run on the admin pages.
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    next();
};

// ---------------------------------------------------------------------------
// Uploads: check the file really is an image by its first bytes.
// ---------------------------------------------------------------------------
const SIGNATURES: { ext: string[]; test: (b: Buffer) => boolean }[] = [
    { ext: ['jpg', 'jpeg'], test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
    { ext: ['png'], test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
    { ext: ['gif'], test: (b) => b.subarray(0, 6).toString('ascii') === 'GIF87a' || b.subarray(0, 6).toString('ascii') === 'GIF89a' },
    { ext: ['webp'], test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
];

export const isRealImage = (filePath: string): boolean => {
    const ext = path.extname(filePath).slice(1).toLowerCase();
    const fd = fs.openSync(filePath, 'r');
    try {
        const head = Buffer.alloc(12);
        fs.readSync(fd, head, 0, 12, 0);
        return SIGNATURES.some((s) => s.ext.includes(ext) && s.test(head));
    } finally {
        fs.closeSync(fd);
    }
};
