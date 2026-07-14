const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        // Keep original filename but add timestamp to avoid conflicts
        const timestamp = Date.now();
        const filename = `${timestamp}-${file.originalname}`;
        cb(null, filename);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB per file
    },
    fileFilter: (req, file, cb) => {
        // Allow only audio files
        const audioMimes = [
            'audio/mpeg',      // MP3
            'audio/wav',       // WAV
            'audio/ogg',       // OGG
            'audio/mp4',       // M4A
            'audio/flac',      // FLAC
            'audio/x-m4a'
        ];
        
        if (audioMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only audio files are allowed'));
        }
    }
});

// Routes

// Get all songs
app.get('/api/songs', (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir);
        const songs = files
            .filter(file => {
                const ext = path.extname(file).toLowerCase();
                return ['.mp3', '.wav', '.ogg', '.m4a', '.flac'].includes(ext);
            })
            .map(file => {
                const filePath = path.join(uploadsDir, file);
                const stats = fs.statSync(filePath);
                const [timestamp, ...nameparts] = file.split('-');
                const originalName = nameparts.join('-');
                
                return {
                    id: file,
                    name: path.parse(originalName).name || file,
                    filename: file,
                    size: stats.size,
                    uploadedAt: new Date(parseInt(timestamp))
                };
            })
            .sort((a, b) => b.uploadedAt - a.uploadedAt);
        
        res.json(songs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upload songs
app.post('/api/upload', upload.array('files', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const uploadedSongs = req.files.map(file => ({
            id: file.filename,
            name: path.parse(file.originalname).name,
            filename: file.filename,
            size: file.size,
            url: `/api/download/${file.filename}`
        }));

        res.status(201).json({
            message: `${req.files.length} song(s) uploaded successfully`,
            songs: uploadedSongs
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Download/Stream song
app.get('/api/download/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        
        // Validate filename to prevent directory traversal
        if (filename.includes('..') || filename.includes('/')) {
            return res.status(400).json({ error: 'Invalid filename' });
        }

        const filePath = path.join(uploadsDir, filename);
        
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        // Set headers for streaming
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Accept-Ranges', 'bytes');
        
        const stat = fs.statSync(filePath);
        const fileSize = stat.size;

        // Handle range requests (for seeking in player)
        const range = req.headers.range;
        if (range) {
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

            res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
            res.setHeader('Content-Length', (end - start) + 1);
            res.status(206);

            fs.createReadStream(filePath, { start, end }).pipe(res);
        } else {
            res.setHeader('Content-Length', fileSize);
            fs.createReadStream(filePath).pipe(res);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete song
app.delete('/api/songs/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        
        if (filename.includes('..') || filename.includes('/')) {
            return res.status(400).json({ error: 'Invalid filename' });
        }

        const filePath = path.join(uploadsDir, filename);
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        fs.unlinkSync(filePath);
        res.json({ message: 'Song deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get storage info
app.get('/api/storage-info', (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir);
        let totalSize = 0;
        
        files.forEach(file => {
            const filePath = path.join(uploadsDir, file);
            const stats = fs.statSync(filePath);
            totalSize += stats.size;
        });

        const maxSize = 300 * 1024 * 1024; // 300MB
        const percentUsed = (totalSize / maxSize) * 100;

        res.json({
            used: totalSize,
            max: maxSize,
            usedMB: (totalSize / (1024 * 1024)).toFixed(2),
            maxMB: (maxSize / (1024 * 1024)).toFixed(2),
            percentUsed: percentUsed.toFixed(2),
            availableMB: ((maxSize - totalSize) / (1024 * 1024)).toFixed(2)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date() });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Error:', error);
    
    if (error instanceof multer.MulterError) {
        if (error.code === 'FILE_TOO_LARGE') {
            return res.status(400).json({ error: 'File too large (max 50MB per file)' });
        }
        return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
});

// Start server
app.listen(PORT, () => {
    console.log(`Audio Player Server running on http://localhost:${PORT}`);
    console.log(`Upload directory: ${uploadsDir}`);
});
