import path from 'path';

// Project root of the backend. When compiled, files run from ./dist, so step
// back out of it to find index.html, upload/ and data/.
export const ROOT = path.basename(__dirname) === 'dist' ? path.dirname(__dirname) : __dirname;
