import fs from 'fs';
import path from 'path';
import { ROOT } from './paths';

// Settings come from environment variables. Locally they can live in
// backend/.env (git-ignored); on the host (Render) set them in its dashboard.
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const required = (name: string): string => {
    const value = process.env[name]?.trim();
    if (!value) {
        throw new Error(`${name} is not set. Add it to backend/.env (see backend/.env.example).`);
    }
    return value;
};

// Supabase project URL, e.g. https://abcdefgh.supabase.co
export const SUPABASE_URL = required('SUPABASE_URL').replace(/\/(rest\/v1)?\/*$/, '');
// Secret key with full access. Server only: never send it to a browser or commit it.
export const SUPABASE_SECRET_KEY = required('SUPABASE_SECRET_KEY');

export const STORAGE_BUCKET = 'product-images';
