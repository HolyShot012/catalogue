import { createClient } from '@supabase/supabase-js';
import { STORAGE_BUCKET, SUPABASE_SECRET_KEY, SUPABASE_URL } from './env';

// One Supabase client for the whole server. It uses the secret key, so it
// bypasses row level security: every check (login, validation) happens in
// this backend before a query runs.
export const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
});

export const storage = db.storage.from(STORAGE_BUCKET);

// Public address of a photo in the bucket (the website loads it directly).
export const publicImageUrl = (storagePath: string) =>
    `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${storagePath.split('/').map(encodeURIComponent).join('/')}`;

type Result<T> = { data: T; error: { message: string } | null };

// Turn a Supabase error into a thrown Error so Express's error handler answers 500.
export const check = <T>(result: Result<T>, what: string): NonNullable<T> => {
    if (result.error) throw new Error(`${what}: ${result.error.message}`);
    if (result.data === null || result.data === undefined) throw new Error(`${what}: no data returned`);
    return result.data as NonNullable<T>;
};

// For writes that return nothing (insert/update/delete without .select(), rpc).
export const run = (result: { error: { message: string } | null }, what: string): void => {
    if (result.error) throw new Error(`${what}: ${result.error.message}`);
};

// Same as check, for .maybeSingle() lookups where "not found" (null) is a normal answer.
export const checkMaybe = <T>(result: Result<T>, what: string): T => {
    if (result.error) throw new Error(`${what}: ${result.error.message}`);
    return result.data;
};

// "Piston Hino 500" -> "piston-hino-500" (same rule as the website's URLs).
export const slugify = (text: string) =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
