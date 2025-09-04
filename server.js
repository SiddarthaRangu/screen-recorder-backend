const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import our database connection from database.js
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// --- Middleware ---
app.use(cors());
app.use(express.json());
// Statically serve the 'uploads' folder so videos can be accessed by URL
app.use('/uploads', express.static(UPLOADS_DIR));


// --- Multer Configuration for File Uploads ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        cb(null, `rec-${uniqueSuffix}${fileExtension}`);
    }
});
const upload = multer({ storage: storage });


// --- API Endpoints ---

// POST /api/recordings -> Upload a recording
app.post('/api/recordings', upload.single('video'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No video file uploaded.' });
    }

    const { filename, path: absolutePath, size } = req.file;
    const relativePath = `/uploads/${path.basename(absolutePath)}`;

    // SQL query to insert metadata into the database
    const sql = `INSERT INTO recordings (filename, filepath, filesize) VALUES (?, ?, ?)`;
    const params = [filename, relativePath, size];

    db.run(sql, params, function (err) {
        if (err) {
            console.error('DB INSERT ERROR:', err.message);
            return res.status(500).json({ message: 'Failed to save recording to database.' });
        }
        res.status(201).json({
            message: 'Recording uploaded successfully!',
            recordingId: this.lastID
        });
    });
});

// GET /api/recordings -> Get a list of all recordings
app.get('/api/recordings', (req, res) => {
    const sql = "SELECT * FROM recordings ORDER BY createdAt DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('DB SELECT ERROR:', err.message);
            return res.status(500).json({ message: 'Failed to retrieve recordings.' });
        }
        res.status(200).json(rows);
    });
});

// --- Start the Server ---
app.listen(PORT, () => {
    console.log(`🚀 Server is running at http://localhost:${PORT}`);
});