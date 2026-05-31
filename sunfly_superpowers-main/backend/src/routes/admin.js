const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { success, fail } = require('../utils/response');
const { getPagination } = require('../utils/pagination');
const { ROLES, CONTENT_STATUS, NOTIF_TYPE, REVIEW_ACTION } = require('../utils/constants');
const db = require('../db/connection');
router.use(auth, requireAdmin);
const REVIEW_COLS = 'c.id, c.title, c.type, c.status, c.view_count, c.like_count, c.comment_count, c.created_at';

// GET /api/admin/review
router.get('/review', (req, res) => {
    const { page, pageSize, offset } = getPagination(req.query);
    const status = req.query.status || CONTENT_STATUS.PENDING;
    const contents = db
        .prepare(
            `
    SELECT ${REVIEW_COLS}, u.nickname as author_nickname
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.status = ? ORDER BY c.created_at ASC LIMIT ? OFFSET ?
  `
        )
        .all(status, pageSize, offset);
    const total = db.prepare('SELECT COUNT(*) as c FROM contents WHERE status = ?').get(status);
    success(res, {
        contents,
        page,
        total: total.c
    });
});

// POST /api/admin/review/:id
router.post('/review/:id', (req, res) => {
    const { action, reason } = req.body;
    if (![REVIEW_ACTION.APPROVE, REVIEW_ACTION.REJECT].includes(action)) {
        return fail(res, 'action 必须为 approve 或 reject', 400);
    }
    const content = db.prepare('SELECT id, user_id, status FROM contents WHERE id = ?').get(req.params.id);
    if (!content) {
        return fail(res, '内容不存在', 404);
    }
    const newStatus = action === REVIEW_ACTION.APPROVE ? CONTENT_STATUS.PUBLISHED : CONTENT_STATUS.REJECTED;
    const type = action === REVIEW_ACTION.APPROVE ? NOTIF_TYPE.REVIEW_APPROVED : NOTIF_TYPE.REVIEW_REJECTED;
    const updateReview = db.transaction(() => {
        db.prepare("UPDATE contents SET status = ?, reviewed_by = ?, reviewed_at = datetime('now'), reject_reason = ?, updated_at = datetime('now') WHERE id = ?").run(
            newStatus,
            req.user.id,
            reason || null,
            req.params.id
        );
        db.prepare('INSERT INTO review_logs (content_id, reviewer_id, action, reason) VALUES (?, ?, ?, ?)').run(req.params.id, req.user.id, action, reason || null);
        db.prepare('INSERT INTO notifications (user_id, type, content_id) VALUES (?, ?, ?)').run(content.user_id, type, req.params.id);
    });
    updateReview();
    success(res, {}, action === REVIEW_ACTION.APPROVE ? '已通过' : '已拒绝');
});

// GET /api/admin/users
router.get('/users', (req, res) => {
    const { page, pageSize, offset } = getPagination(req.query);
    const users = db.prepare('SELECT id, nickname, avatar, phone, role, verified_at, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?').all(pageSize, offset);
    success(res, {
        users,
        page
    });
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', (req, res) => {
    const { role } = req.body;
    if (![ROLES.CREATOR, ROLES.SHOP_ADMIN, ROLES.ADMIN].includes(role)) {
        return fail(res, '无效角色', 400);
    }
    const targetId = parseInt(req.params.id, 10);
    if (targetId === req.user.id) {
        return fail(res, '不能修改自己的角色', 400);
    }
    db.prepare("UPDATE users SET role = ?, verified_at = CASE WHEN ? = 'creator' THEN datetime('now') ELSE verified_at END, updated_at = datetime('now') WHERE id = ?").run(
        role,
        role,
        targetId
    );
    success(res, {}, '角色已更新');
});

// POST /api/admin/users/:id/ban
router.post('/users/:id/ban', (req, res) => {
    const targetId = parseInt(req.params.id, 10);
    if (targetId === req.user.id) {
        return fail(res, '不能封禁自己', 400);
    }
    const target = db.prepare('SELECT role FROM users WHERE id = ?').get(targetId);
    if (!target) {
        return fail(res, '用户不存在', 404);
    }
    if (target.role === ROLES.ADMIN) {
        return fail(res, '不能封禁其他管理员', 400);
    }
    db.prepare("UPDATE users SET role = ?, updated_at = datetime('now') WHERE id = ?").run(ROLES.CREATOR, targetId);
    success(res, {}, '已封禁');
});

// GET /api/admin/stats
router.get('/stats', (req, res) => {
    const row = db
        .prepare(
            `
    SELECT
      (SELECT COUNT(*) FROM users) as total_users,
      (SELECT COUNT(*) FROM contents) as total_contents,
      (SELECT COUNT(*) FROM contents WHERE status = 'published') as published_contents,
      (SELECT COUNT(*) FROM contents WHERE status = 'pending') as pending_review,
      (SELECT COUNT(*) FROM likes) as total_likes,
      (SELECT COUNT(*) FROM comments) as total_comments
  `
        )
        .get();
    success(res, {
        stats: row
    });
});

// ===== Fish species CRUD =====

router.get('/fish', (req, res) => {
    const fish = db
        .prepare(
            "SELECT c.*, (SELECT COUNT(*) FROM fish_flies WHERE fish_id=c.id) as fly_count FROM categories c WHERE c.type='fish' AND c.parent_id IS NOT NULL ORDER BY c.sort_order"
        )
        .all();
    success(res, {
        fish
    });
});
router.post('/fish', (req, res) => {
    const { name, cover_image, description, habits, region, season, water_type, difficulty, sort_order } = req.body;
    if (!name) {
        return fail(res, '名称必填', 422);
    }
    const parent = db.prepare("SELECT id FROM categories WHERE type='fish' AND parent_id IS NULL LIMIT 1").get();
    if (!parent) {
        return fail(res, '请先创建对象鱼父分类', 500);
    }
    const r = db
        .prepare(
            'INSERT INTO categories (parent_id, name, cover_image, description, habits, region, season, water_type, difficulty, type, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
        )
        .run(parent.id, name, cover_image || '', description || '', habits || '', region || '', season || '', water_type || '', difficulty || '1', 'fish', sort_order || 0);
    success(
        res,
        {
            id: r.lastInsertRowid
        },
        '已创建',
        201
    );
});
router.put('/fish/:id', (req, res) => {
    const f = db.prepare("SELECT id FROM categories WHERE id=? AND type='fish'").get(req.params.id);
    if (!f) {
        return fail(res, '鱼种不存在', 404);
    }
    const { name, cover_image, description, habits, region, season, water_type, difficulty, sort_order } = req.body;
    db.prepare(
        `UPDATE categories SET name=COALESCE(?,name), cover_image=COALESCE(?,cover_image), description=COALESCE(?,description),
    habits=COALESCE(?,habits), region=COALESCE(?,region), season=COALESCE(?,season),
    water_type=COALESCE(?,water_type), difficulty=COALESCE(?,difficulty), sort_order=COALESCE(?,sort_order)
    WHERE id=?`
    ).run(name, cover_image, description, habits, region, season, water_type, difficulty, sort_order, req.params.id);
    success(res, {}, '已更新');
});
router.delete('/fish/:id', (req, res) => {
    db.prepare('DELETE FROM fish_flies WHERE fish_id=?').run(req.params.id);
    db.prepare("DELETE FROM categories WHERE id=? AND type='fish' AND parent_id IS NOT NULL").run(req.params.id);
    success(res, {}, '已删除');
});

// ===== Fly management =====

router.get('/flies', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const ps = 20;
    const flies = db
        .prepare(
            `SELECT c.*, cat.name as tying_name, u.nickname as author_nickname
    FROM contents c LEFT JOIN categories cat ON c.category_id=cat.id
    JOIN users u ON c.user_id=u.id
    WHERE c.status='published' ORDER BY c.id DESC LIMIT ? OFFSET ?`
        )
        .all(ps, (page - 1) * ps);
    const total = db.prepare("SELECT COUNT(*) as c FROM contents WHERE status='published'").get();
    success(res, {
        flies,
        page,
        total: total.c
    });
});
router.put('/flies/:id', (req, res) => {
    const { title, cover_image, difficulty, style, hook_size, is_tying_tutorial, category_id } = req.body;
    const existing = db.prepare('SELECT id FROM contents WHERE id=?').get(req.params.id);
    if (!existing) {
        return fail(res, '不存在', 404);
    }
    db.prepare(
        `UPDATE contents SET title=COALESCE(?,title), cover_image=COALESCE(?,cover_image),
    difficulty=COALESCE(?,difficulty), style=COALESCE(?,style), hook_size=COALESCE(?,hook_size),
    is_tying_tutorial=COALESCE(?,is_tying_tutorial), category_id=COALESCE(?,category_id),
    updated_at=datetime('now') WHERE id=?`
    ).run(title, cover_image, difficulty, style, hook_size, is_tying_tutorial, category_id, req.params.id);
    success(res, {}, '已更新');
});
router.delete('/flies/:id', (req, res) => {
    db.prepare('DELETE FROM fish_flies WHERE content_id=?').run(req.params.id);
    db.prepare('DELETE FROM contents WHERE id=?').run(req.params.id);
    success(res, {}, '已删除');
});

// ===== Fish↔Fly relationship =====

router.post('/fish/:id/flies', (req, res) => {
    const { content_id } = req.body;
    if (!content_id) {
        return fail(res, '缺少content_id', 422);
    }
    db.prepare('INSERT OR IGNORE INTO fish_flies (fish_id, content_id) VALUES (?,?)').run(req.params.id, content_id);
    success(res, {}, '关联已添加', 201);
});
router.delete('/fish/:id/flies/:contentId', (req, res) => {
    db.prepare('DELETE FROM fish_flies WHERE fish_id=? AND content_id=?').run(req.params.id, req.params.contentId);
    success(res, {}, '关联已删除');
});
module.exports = router;
