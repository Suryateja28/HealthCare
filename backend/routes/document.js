const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');
const auth = require('../middleware/authMiddleware');

// Configure Multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        try {
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }
            cb(null, uploadDir);
        } catch (err) {
            console.error('Error creating upload directory:', err);
            cb(err);
        }
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Only images and PDFs are allowed'));
        }
    }
});

// @route   POST api/documents
// @desc    Upload a new medical document
// @access  Private
router.post('/', [auth, upload.single('document')], async (req, res) => {
    try {
        console.log('Incoming Document Upload Request');
        console.log('File:', req.file);
        console.log('Body:', req.body);

        if (!req.file) {
            console.log('Upload failed: No file received');
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { title, type } = req.body;

        const newDoc = new Document({
            user: req.user.id,
            title,
            type,
            fileName: req.file.originalname,
            filePath: `uploads/${req.file.filename}`,
            fileType: req.file.mimetype
        });

        const doc = await newDoc.save();
        console.log('Document metadata saved to DB:', doc._id);
        res.json(doc);
    } catch (err) {
        console.error('Document Upload Error:', err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// @route   GET api/documents
// @desc    Get user's documents
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const docs = await Document.find({ user: req.user.id }).sort({ uploadDate: -1 });
        res.json(docs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/documents/:id
// @desc    Delete a document
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id);

        if (!doc) {
            return res.status(404).json({ message: 'Document not found' });
        }

        if (doc.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Delete file from disk using absolute path
        const absolutePath = path.join(__dirname, '..', doc.filePath);
        if (fs.existsSync(absolutePath)) {
            fs.unlinkSync(absolutePath);
            console.log('File deleted from disk:', absolutePath);
        } else {
            console.warn('File not found on disk during deletion attempt:', absolutePath);
        }

        await doc.deleteOne();
        res.json({ message: 'Document removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
