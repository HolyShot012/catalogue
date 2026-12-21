// Loads the starting catalogue into Supabase: categories, the 13 products and
// their photos. Run once after the migration:  yarn --cwd backend seed
// Safe to run again: it skips categories, products and photos that exist.
import fs from 'fs';
import path from 'path';
import { check, checkMaybe, db, run, slugify, storage } from '../db';
import { CATEGORIES, PHOTO_DIR, SEED_PRODUCTS, productPhotos } from './products';

const main = async () => {
    // 1. Categories, in website order.
    const existingCats = new Set(check(await db.from('categories').select('name'), 'read categories').map((c) => c.name));
    const newCats = CATEGORIES.filter((name) => !existingCats.has(name)).map((name) => ({
        name,
        slug: slugify(name),
        sort_order: CATEGORIES.indexOf(name) + 1,
    }));
    if (newCats.length) run(await db.from('categories').insert(newCats), 'insert categories');
    const categoryId = new Map(
        check(await db.from('categories').select('id, name'), 'read categories').map((c) => [c.name, c.id]),
    );
    console.log(`Categories: ${categoryId.size} (${newCats.length} new)`);

    // 2. Photo files into the Storage bucket (skips files already there).
    const files = fs.readdirSync(PHOTO_DIR).filter((f) => f.endsWith('.webp'));
    const { data: stored, error } = await storage.list('products', { limit: 1000 });
    if (error) throw new Error(`list bucket: ${error.message}`);
    const already = new Set(stored.map((o) => o.name));
    let uploaded = 0;
    for (const file of files) {
        if (already.has(file)) continue;
        const { error: upErr } = await storage.upload(`products/${file}`, fs.readFileSync(path.join(PHOTO_DIR, file)), {
            contentType: 'image/webp',
            cacheControl: '31536000',
            upsert: false,
        });
        if (upErr) throw new Error(`upload ${file}: ${upErr.message}`);
        uploaded++;
        process.stdout.write(`\rPhotos uploaded: ${uploaded}`);
    }
    console.log(`\rPhotos: ${files.length} in bucket (${uploaded} new)      `);

    // 3. Products and their photo rows, in catalogue order (featured first).
    let added = 0;
    for (const p of SEED_PRODUCTS) {
        const slug = slugify(p.name);
        const exists = checkMaybe(await db.from('products').select('id').eq('slug', slug).maybeSingle(), 'find product');
        if (exists) continue;
        const cat = categoryId.get(p.category);
        if (!cat) throw new Error(`Unknown category "${p.category}" for ${p.name}`);
        const row = check(
            await db
                .from('products')
                .insert({ name: p.name, slug, description: p.description, featured: p.featured ?? false, category_id: cat })
                .select('id')
                .single(),
            `insert ${p.name}`,
        );
        const photos = productPhotos(p.photoPrefix, p.firstPhoto);
        if (photos.length) {
            run(
                await db.from('product_images').insert(
                    photos.map((storage_path, position) => ({
                        product_id: row.id,
                        storage_path,
                        position,
                        alt_text: position === 0 ? p.name : `${p.name} – ảnh ${position + 1}`,
                    })),
                ),
                `insert photos for ${p.name}`,
            );
        }
        added++;
        console.log(`Product #${row.id}: ${p.name} (${photos.length} photos)`);
    }
    console.log(`Products: ${SEED_PRODUCTS.length} (${added} new)`);
};

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
