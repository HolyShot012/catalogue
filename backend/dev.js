// Starts the backend with ts-node-dev, using a temp folder inside the project.
// ts-node-dev writes a helper .js file to the system temp folder; if that folder
// happens to contain a package.json with "type": "module", Node loads the helper
// as an ES module and the server crashes before it starts.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const tmp = path.join(__dirname, '.tmp');
fs.mkdirSync(tmp, { recursive: true });

const env = { ...process.env, TEMP: tmp, TMP: tmp, TMPDIR: tmp };
const bin = require.resolve('ts-node-dev/lib/bin');

const child = spawn(process.execPath, [bin, 'server.ts', ...process.argv.slice(2)], {
    cwd: __dirname,
    env,
    stdio: 'inherit',
});
child.on('exit', (code) => process.exit(code ?? 0));
