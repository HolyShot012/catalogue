// Creates an admin login, or sets a new password for an existing one.
// Usage: yarn --cwd backend create-admin <username> "<Display name>"
// Then type the password (at least 12 characters; it is not shown).
import readline from 'readline';
import { check, db, run } from '../db';
import { hashPassword } from '../security';

const askHidden = (question: string): Promise<string> =>
    new Promise((resolve) => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        // Show the question but not what is typed.
        (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
            if (s.includes(question)) process.stdout.write(s);
        };
        rl.question(question, (answer) => {
            rl.close();
            process.stdout.write('\n');
            resolve(answer);
        });
    });

const main = async () => {
    const [usernameArg, ...nameParts] = process.argv.slice(2);
    const username = (usernameArg ?? '').trim().toLowerCase();
    const displayName = nameParts.join(' ').trim() || username;
    if (!/^[a-z0-9._-]{3,50}$/.test(username)) {
        throw new Error('Usage: yarn --cwd backend create-admin <username> "<Display name>"  (username: 3-50 of a-z 0-9 . _ -)');
    }

    const password = process.env.ADMIN_PASSWORD ?? (await askHidden(`Mật khẩu cho ${username} (ít nhất 12 ký tự): `));
    if (password.length < 12) throw new Error('Mật khẩu quá ngắn: cần ít nhất 12 ký tự.');

    run(
        await db
            .from('admin_users')
            .upsert({ username, display_name: displayName, password_hash: hashPassword(password) }, { onConflict: 'username' }),
        'save admin',
    );
    // A new password logs out every session of this user.
    const user = check(await db.from('admin_users').select('id').eq('username', username).single(), 'find admin');
    run(await db.from('admin_sessions').delete().eq('admin_user_id', user.id), 'clear sessions');
    console.log(`Admin "${username}" (${displayName}) saved.`);
};

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
