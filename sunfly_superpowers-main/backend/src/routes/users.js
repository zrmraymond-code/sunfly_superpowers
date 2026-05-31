const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { getUserById, getUserContents, getUserBookmarks, updateProfile, applyCreator, applyShopAdmin, followUser, unfollowUser, getFollowStatus } = require('../services/users');

// GET /api/users/me
router.get('/me', auth, (req, res) => {
    const user = getUserById(req.user.id, req.user.id);
    if (!user) {
        return fail(res, '用户不存在', 404);
    }
    success(res, {
        user
    });
});

// PUT /api/users/me
router.put('/me', auth, (req, res) => {
    const user = updateProfile(req.user.id, req.body);
    if (!user) {
        return fail(res, '无有效更新字段', 400);
    }
    success(res, {
        user
    });
});

// GET /api/users/me/contents
router.get('/me/contents', auth, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const status = req.query.status;
    const contents = getUserContents(req.user.id, status, page);
    success(res, {
        contents,
        page
    });
});

// GET /api/users/me/bookmarks
router.get('/me/bookmarks', auth, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const bookmarks = getUserBookmarks(req.user.id, page);
    success(res, {
        bookmarks,
        page
    });
});

// POST /api/users/me/apply-creator
router.post('/me/apply-creator', auth, (req, res) => {
    const user = applyCreator(req.user.id);
    success(
        res,
        {
            user
        },
        '申请已提交'
    );
});

// POST /api/users/me/apply-shop-admin
router.post('/me/apply-shop-admin', auth, (req, res) => {
    const user = applyShopAdmin(req.user.id);
    success(
        res,
        {
            user
        },
        '申请已通过，您已成为店小二'
    );
});

// GET /api/users/:id
router.get('/:id', optionalAuth, (req, res) => {
    const currentUserId = req.user ? req.user.id : null;
    const user = getUserById(parseInt(req.params.id, 10), currentUserId);
    if (!user) {
        return fail(res, '用户不存在', 404);
    }
    const contents = getUserContents(parseInt(req.params.id, 10), 'published', 1);
    if (currentUserId) {
        user.is_following = getFollowStatus(currentUserId, user.id);
    }
    success(res, {
        user,
        contents
    });
});

// POST /api/users/:id/follow
router.post('/:id/follow', auth, (req, res) => {
    const targetId = parseInt(req.params.id, 10);
    if (targetId === req.user.id) {
        return fail(res, '不能关注自己', 400);
    }
    const result = followUser(req.user.id, targetId);
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(res, {}, '关注成功');
});

// DELETE /api/users/:id/follow
router.delete('/:id/follow', auth, (req, res) => {
    const targetId = parseInt(req.params.id, 10);
    unfollowUser(req.user.id, targetId);
    success(res, {}, '已取消关注');
});
module.exports = router;
