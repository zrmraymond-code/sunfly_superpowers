const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const config = require('../config');

// Ensure upload directory exists
const uploadDir = path.isAbsolute(config.uploadDir) ? config.uploadDir : path.resolve(config.uploadDir);
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, {
        recursive: true
    });
}
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
    }
});
const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime'];
const upload = multer({
    storage,
    limits: {
        fileSize: Math.max(config.maxImageSize, config.maxVideoSize)
    },
    fileFilter: (req, file, cb) => {
        if (!allowedMimes.includes(file.mimetype)) {
            return cb(new Error('不支持的文件格式'));
        }
        cb(null, true);
    }
});
module.exports = upload;
