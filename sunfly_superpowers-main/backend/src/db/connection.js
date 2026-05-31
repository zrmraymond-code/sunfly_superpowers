const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// DB_PATH env var (with absolute path support), or default project-relative path
let DB_PATH;
if (process.env.DB_PATH) {
    DB_PATH = path.isAbsolute(process.env.DB_PATH) ? process.env.DB_PATH : path.resolve(process.env.DB_PATH);
} else {
    DB_PATH = path.join(__dirname, '..', '..', '..', 'database', 'sunfly.db');
}

// Ensure database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, {
        recursive: true
    });
}
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
process.on('SIGINT', () => {
    db.close();
    process.exit(0);
});
process.on('SIGTERM', () => {
    db.close();
    process.exit(0);
});
module.exports = db;
