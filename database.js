const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Define the path for our database file
const DB_PATH = path.join(__dirname, 'database.db');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure the 'uploads' directory for storing videos exists
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
    console.log(`✅ Created 'uploads' directory.`);
}

// 1. Create a new database instance. The file 'database.db' will be created if it doesn't exist.
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        // If we can't connect to the database, it's a critical error.
        console.error('❌ DATABASE CONNECTION ERROR:', err.message);
        throw err;
    } else {
        console.log('✅ Connected to the SQLite database.');
        // 2. Once connected, create the 'recordings' table.
        // "CREATE TABLE IF NOT EXISTS" ensures we don't try to recreate it on every server start.
        db.run(`CREATE TABLE IF NOT EXISTS recordings (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            filename  TEXT NOT NULL,
            filepath  TEXT NOT NULL UNIQUE,
            filesize  INTEGER NOT NULL,
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                // If we can't create the table, something is wrong.
                console.error('❌ ERROR CREATING TABLE:', err.message);
            } else {
                console.log('✅ "recordings" table is ready.');
            }
        });
    }
});

// 3. Export the database connection object so other parts of our application can use it.
module.exports = db;