const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const {
    getGroups,
    getGroup,
    getGroupMembers,
    joinGroup,
    leaveGroup,
    isGroupMember,
    getGuides,
    getGuide,
    bookGuide,
    getEvents,
    getEvent,
    joinEvent
} = require('../services/community');

// GET /api/groups
router.get('/groups', (req, res) => {
    const groups = getGroups();
    success(res, {
        groups
    });
});

// GET /api/groups/:id
router.get('/groups/:id', optionalAuth, (req, res) => {
    const group = getGroup(parseInt(req.params.id, 10));
    if (!group) {
        return fail(res, '群不存在', 404);
    }
    const members = getGroupMembers(group.id);
    group.is_member = req.user ? isGroupMember(req.user.id, group.id) : false;
    success(res, {
        group,
        members
    });
});

// POST /api/groups/:id/join
router.post('/groups/:id/join', auth, (req, res) => {
    const result = joinGroup(req.user.id, parseInt(req.params.id, 10));
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(res, {}, result.message);
});

// POST /api/groups/:id/leave
router.post('/groups/:id/leave', auth, (req, res) => {
    const result = leaveGroup(req.user.id, parseInt(req.params.id, 10));
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(res, {}, result.message);
});

// GET /api/guides
router.get('/guides', (req, res) => {
    const guides = getGuides();
    success(res, {
        guides
    });
});

// GET /api/guides/:id
router.get('/guides/:id', (req, res) => {
    const guide = getGuide(parseInt(req.params.id, 10));
    if (!guide) {
        return fail(res, '导钓不存在', 404);
    }
    success(res, {
        guide
    });
});

// POST /api/guides/:id/book
router.post('/guides/:id/book', auth, (req, res) => {
    const result = bookGuide(req.user.id, parseInt(req.params.id, 10), req.body);
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(
        res,
        {
            order_id: result.order_id
        },
        '预约成功',
        201
    );
});

// GET /api/events
router.get('/events', (req, res) => {
    const events = getEvents();
    success(res, {
        events
    });
});

// GET /api/events/:id
router.get('/events/:id', (req, res) => {
    const event = getEvent(parseInt(req.params.id, 10));
    if (!event) {
        return fail(res, '活动不存在', 404);
    }
    success(res, {
        event
    });
});

// POST /api/events/:id/join
router.post('/events/:id/join', auth, (req, res) => {
    const result = joinEvent(req.user.id, parseInt(req.params.id, 10));
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(res, {}, result.message);
});
module.exports = router;
