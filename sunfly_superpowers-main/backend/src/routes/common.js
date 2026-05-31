const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { success } = require('../utils/response');
const db = require('../db/connection');

// GET /api/tags
router.get('/tags', (req, res) => {
    const tags = db.prepare('SELECT * FROM tags ORDER BY id').all();
    success(res, {
        tags
    });
});

// GET /api/notifications
router.get('/notifications', auth, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = 20;
    const offset = (page - 1) * pageSize;
    const notifications = db
        .prepare(
            `
    SELECT n.*, u.nickname as from_nickname, u.avatar as from_avatar
    FROM notifications n LEFT JOIN users u ON n.from_user_id = u.id
    WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT ? OFFSET ?
  `
        )
        .all(req.user.id, pageSize, offset);
    const unread = db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user.id);
    success(res, {
        notifications,
        unread_count: unread.c,
        page
    });
});

// PUT /api/notifications/read-all
router.put('/notifications/read-all', auth, (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    success(res, {}, '全部已读');
});

// POST /api/upload
router.post('/upload', auth, (req, res) => {
    const upload = require('../utils/upload');
    upload.single('file')(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: '请选择文件'
            });
        }
        const url = `/uploads/${req.file.filename}`;
        success(
            res,
            {
                url,
                filename: req.file.filename
            },
            '上传成功',
            201
        );
    });
});
module.exports = router;
