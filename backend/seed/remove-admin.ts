// Deletes an admin login and logs it out everywhere.
// Usage: yarn --cwd backend remove-admin <username>
import { check, db } from '../db';

const main = async () => {
    const username = (process.argv[2] ?? '').trim().toLowerCase();
    if (!username) throw new Error('Usage: yarn --cwd backend remove-admin <username>');

    // Sessions are removed with the user (on delete cascade).
    const deleted = check(await db.from('admin_users').delete().eq('username', username).select('username'), 'delete admin');
    if (deleted.length === 0) throw new Error(`No admin named "${username}".`);

    const left = check(await db.from('admin_users').select('username').order('username'), 'list admins');
    console.log(`Admin "${username}" removed. Admins left: ${left.map((a) => a.username).join(', ') || 'none'}`);
};

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
