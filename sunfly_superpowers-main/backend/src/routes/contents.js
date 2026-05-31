const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { auth, optionalAuth } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');
const { success, fail } = require('../utils/response');
const { createContent, getContent, getFeed, toggleLike, toggleBookmark, getComments, addComment, incrementView, searchContents } = require('../services/contents');
function canView(content, user) {
    if (!content) {
        return false;
    }
    if (content.status === 'published') {
        return true;
    }
    return user && user.role === 'admin';
}

// GET /api/feed
router.get('/feed', optionalAuth, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const userId = req.user ? req.user.id : null;
    const categoryId = req.query.category_id ? parseInt(req.query.category_id, 10) : null;
    const contents = getFeed(userId, page, 20, categoryId);
    success(res, {
        contents,
        page
    });
});

// GET /api/contents/:id
router.get('/contents/:id', optionalAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    const userId = req.user ? req.user.id : null;
    const content = getContent(id, userId);
    if (!canView(content, req.user)) {
        return fail(res, '内容不存在', 404);
    }
    incrementView(id, userId);
    success(res, {
        content
    });
});

// POST /api/contents
router.post('/contents', auth, requireFields('title'), (req, res) => {
    const content = createContent(req.user.id, req.body);
    success(
        res,
        {
            content
        },
        '已提交审核',
        201
    );
});

// PUT /api/contents/:id
router.put('/contents/:id', auth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    const existing = getContent(id);
    if (!existing || existing.user_id !== req.user.id) {
        return fail(res, '无权限', 403);
    }
    const { title, body, cover_image, video_url, tag_ids } = req.body;
    db.prepare(
        "UPDATE contents SET title = COALESCE(?, title), body = COALESCE(?, body), cover_image = COALESCE(?, cover_image), video_url = COALESCE(?, video_url), status = 'pending', updated_at = datetime('now') WHERE id = ?"
    ).run(title, body ? JSON.stringify(body) : null, cover_image, video_url, id);
    if (tag_ids) {
        db.prepare('DELETE FROM content_tags WHERE content_id = ?').run(id);
        const insert = db.prepare('INSERT OR IGNORE INTO content_tags (content_id, tag_id) VALUES (?, ?)');
        for (const tid of tag_ids) {
            insert.run(id, tid);
        }
    }
    success(
        res,
        {
            content: getContent(id)
        },
        '更新成功，待重新审核'
    );
});

// POST /api/contents/:id/like
router.post('/contents/:id/like', auth, (req, res) => {
    const liked = toggleLike(req.user.id, parseInt(req.params.id, 10));
    success(res, {
        liked
    });
});

// POST /api/contents/:id/bookmark
router.post('/contents/:id/bookmark', auth, (req, res) => {
    const bookmarked = toggleBookmark(req.user.id, parseInt(req.params.id, 10));
    success(res, {
        bookmarked
    });
});

// GET /api/contents/:id/comments
router.get('/contents/:id/comments', (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const comments = getComments(parseInt(req.params.id, 10), page);
    success(res, {
        comments,
        page
    });
});

// POST /api/contents/:id/comments
router.post('/contents/:id/comments', auth, requireFields('body'), (req, res) => {
    const comment = addComment(req.user.id, parseInt(req.params.id, 10), req.body.body, req.body.parent_id);
    success(
        res,
        {
            comment
        },
        '评论成功',
        201
    );
});

// GET /api/search
router.get('/search', (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const q = req.query.q;
    if (!q) {
        return fail(res, '缺少搜索关键词', 400);
    }
    const result = searchContents(q, page);
    success(res, {
        contents: result.contents,
        total: result.total,
        page
    });
});
module.exports = router;
