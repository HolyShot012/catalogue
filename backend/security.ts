import crypto from 'crypto';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import { IS_PRODUCTION, SUPABASE_URL } from './env';
import { check, checkMaybe, db, run } from './db';

export { IS_PRODUCTION };

// Website addresses allowed to call the API from a browser, comma-separated.
export const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://localhost:4173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const SESSION_COOKIE = 'dlp_admin';
const SESSION_HOURS = 8;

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

// Checked when the username does not exist, so both cases take the same time.
const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString('hex'));

// ---------------------------------------------------------------------------
// Sessions: a random token in an HttpOnly cookie. The database keeps only its
// SHA-256, so a leaked database cannot be used to log in. Sessions survive
// restarts and work across several server instances.
// ---------------------------------------------------------------------------
const tokenHash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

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

export interface AdminUser {
    id: string;
    username: string;
    displayName: string;
}

// The logged-in admin for this request, or null.
const currentAdmin = async (req: Request & { admin?: AdminUser | null }): Promise<AdminUser | null> => {
    if (req.admin !== undefined) return req.admin;
    const token = readCookie(req, SESSION_COOKIE);
    req.admin = null;
    if (!token || token.length > 100) return null;

    const row = checkMaybe(
        await db
            .from('admin_sessions')
            .select('expires_at, admin_users(id, username, display_name)')
            .eq('token_hash', tokenHash(token))
            .maybeSingle(),
        'read session',
    ) as unknown as { expires_at: string; admin_users: { id: string; username: string; display_name: string } | null } | null;

    if (!row?.admin_users || new Date(row.expires_at).getTime() < Date.now()) return null;
    req.admin = { id: row.admin_users.id, username: row.admin_users.username, displayName: row.admin_users.display_name };
    return req.admin;
};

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

export const requireAdmin: RequestHandler = async (req, res, next) => {
    if (!(await currentAdmin(req))) return sendError(res, 401, 'Unauthorized', 'Vui lòng đăng nhập.');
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
    async (req, res) => {
        if (!fromSameSite(req)) return sendError(res, 403, 'Forbidden', 'Yêu cầu không hợp lệ.');
        const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
        const password = typeof req.body?.password === 'string' ? req.body.password : '';
        if (!username || !password || username.length > 50 || password.length > 200) {
            return sendError(res, 401, 'Unauthorized', 'Tên đăng nhập hoặc mật khẩu không đúng.');
        }

        const user = checkMaybe(
            await db.from('admin_users').select('id, password_hash').eq('username', username).maybeSingle(),
            'find admin',
        );
        const ok = verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
        if (!user || !ok) return sendError(res, 401, 'Unauthorized', 'Tên đăng nhập hoặc mật khẩu không đúng.');

        const token = crypto.randomBytes(32).toString('base64url');
        run(
            await db.from('admin_sessions').insert({
                token_hash: tokenHash(token),
                admin_user_id: user.id,
                expires_at: new Date(Date.now() + SESSION_HOURS * 3600 * 1000).toISOString(),
            }),
            'create session',
        );
        // Tidy up: expired sessions are no longer needed.
        await db.from('admin_sessions').delete().lt('expires_at', new Date().toISOString());

        res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${token}; ${cookieAttributes(SESSION_HOURS * 3600)}`);
        res.json({ result: 'ok' });
    },
];

export const logout: RequestHandler = async (req, res) => {
    const token = readCookie(req, SESSION_COOKIE);
    if (token && token.length <= 100) {
        run(await db.from('admin_sessions').delete().eq('token_hash', tokenHash(token)), 'delete session');
    }
    res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; ${cookieAttributes(0)}`);
    res.json({ result: 'ok' });
};

export const me: RequestHandler = async (req, res) => {
    const admin = await currentAdmin(req);
    // siteUrl: where the admin page's "Xem trang web" link goes.
    res.json({ result: 'ok', loggedIn: Boolean(admin), displayName: admin?.displayName, siteUrl: ALLOWED_ORIGINS[0] });
};

// ---------------------------------------------------------------------------
// Security headers for every response
// ---------------------------------------------------------------------------
export const securityHeaders = (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    // The default photo is shown on the website, which lives on another domain.
    res.setHeader('Cross-Origin-Resource-Policy', req.path.startsWith('/upload/') ? 'cross-origin' : 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (IS_PRODUCTION) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    // Neither the admin dashboard nor the API should appear in search results.
    if (!req.path.startsWith('/upload/')) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    // Only our own scripts and styles may run on the admin pages; photos also come from Supabase Storage.
    res.setHeader(
        'Content-Security-Policy',
        `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob: ${SUPABASE_URL}; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`,
    );
    next();
};
