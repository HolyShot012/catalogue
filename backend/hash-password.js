// Prints an ADMIN_PASSWORD_HASH value for a new admin password.
// Usage: yarn --cwd backend hash-password   (then type the password)
// Put the printed line in backend/.env locally, or in the host's environment
// variables (e.g. Render) in production. Never commit the password itself.
const crypto = require('crypto');
const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
// Hide what is typed.
rl._writeToOutput = (s) => { if (s.includes('Mật khẩu')) process.stdout.write(s); };

rl.question('Mật khẩu quản trị mới (ít nhất 12 ký tự): ', (password) => {
  rl.close();
  process.stdout.write('\n');
  if (password.length < 12) {
    console.error('Mật khẩu quá ngắn: cần ít nhất 12 ký tự.');
    process.exit(1);
  }
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt.toString('base64')}$${hash.toString('base64')}`);
});
