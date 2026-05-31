const fs = require('fs');
const path = require('path');
const db = require('./connection');
function seedWikis() {
    // Check if already seeded
    const count = db.prepare('SELECT COUNT(*) as c FROM contents').get();
    if (count.c > 0) {
        console.log(`Contents already seeded (${count.c} entries), skipping`);
        return;
    }

    // Get admin user
    const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    if (!admin) {
        console.log('No admin user found, skipping wiki seed');
        return;
    }

    // Read SQL file
    const sqlPath = path.join(__dirname, '..', '..', '..', 'material', 'wikis.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf-8');

    // Copy images directory
    const srcImagesDir = path.join(__dirname, '..', '..', '..', 'material', 'images');
    const destImagesDir = path.join(__dirname, '..', '..', '..', 'uploads', 'wikis');
    if (!fs.existsSync(destImagesDir)) {
        fs.mkdirSync(destImagesDir, {
            recursive: true
        });
    }

    // Prepare insert statement
    const insertStmt = db.prepare(`
    INSERT INTO contents (user_id, title, body, type, cover_image, status, created_at, updated_at)
    VALUES (?, ?, ?, 'article', ?, 'published', ?, ?)
  `);

    // Parse each INSERT line
    const lines = sqlContent.split(/\r?\n/);
    let imported = 0;
    let imageCopyCount = 0;
    for (const line of lines) {
        // Match INSERT INTO `wikis` VALUES (...);
        const match = line.match(/^INSERT INTO `wikis` VALUES \((.*)\);$/);
        if (!match) {
            continue;
        }
        const row = match[1];

        // Parse MySQL values with state machine — handles '...' strings with \' escapes
        const values = [];
        let i = 0;
        while (i < row.length) {
            // Skip leading whitespace and commas
            while (i < row.length && row[i] !== "'") {
                i++;
            }
            if (i >= row.length) {
                break;
            }

            // Start of a quoted string
            i++; // skip opening quote
            let current = '';
            while (i < row.length) {
                const ch = row[i];
                if (ch === '\\' && i + 1 < row.length) {
                    // Escape sequence: treat next char literally
                    current += row[i + 1];
                    i += 2;
                } else if (ch === "'") {
                    // End of quoted string
                    i++; // skip closing quote
                    break;
                } else {
                    current += ch;
                    i++;
                }
            }
            values.push(current);
        }

        // We expect at least 9 fields: id, title, image, content, category_id, status, sort, created_at, updated_at
        if (values.length >= 8) {
            const title = values[1];
            const imagePath = values[2]; // e.g., "images/filename.jpg"
            const content = values[3];
            const createdAt = values[7] || new Date().toISOString().replace('T', ' ').substring(0, 19);
            const updatedAt = (values.length >= 9 && values[8]) || createdAt;

            // Extract just the filename from the image path
            const imageFile = imagePath.replace(/^images[\\/]/, '');

            // Copy image if it exists
            const srcImg = path.join(srcImagesDir, imageFile);
            const destImg = path.join(destImagesDir, imageFile);
            if (fs.existsSync(srcImg)) {
                fs.copyFileSync(srcImg, destImg);
                imageCopyCount++;
            }
            const coverImage = `/uploads/wikis/${imageFile}`;
            const body = JSON.stringify({
                html: content
            });
            try {
                insertStmt.run(admin.id, title, body, coverImage, createdAt, updatedAt);
                imported++;
            } catch (err) {
                console.log('CatchClause', err);
                console.log('CatchClause', err);
                console.error(`Failed to insert wiki entry "${title}": ${err.message}`);
            }
        }
    }
    console.log(`Seeded ${imported} wiki entries (${imageCopyCount} images copied)`);
}
module.exports = {
    seedWikis
};
