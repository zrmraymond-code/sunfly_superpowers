const db = require('../db/connection');
function getUserById(id, currentUserId) {
    const user = db.prepare('SELECT id, nickname, avatar, role, bio, verified_at, created_at FROM users WHERE id = ?').get(id);
    if (!user) {
        return null;
    }
    const contentCount = db.prepare("SELECT COUNT(*) as c FROM contents WHERE user_id = ? AND status = 'published'").get(id);
    const followerCount = db.prepare('SELECT COUNT(*) as c FROM follows WHERE following_id = ?').get(id);
    const followingCount = db.prepare('SELECT COUNT(*) as c FROM follows WHERE follower_id = ?').get(id);
    user.content_count = contentCount.c;
    user.follower_count = followerCount.c;
    user.following_count = followingCount.c;
    return user;
}
function getUserContents(userId, status, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    let query = 'SELECT id, title, cover_image, type, status, view_count, like_count, comment_count, created_at FROM contents WHERE user_id = ?';
    const params = [userId];
    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);
    return db.prepare(query).all(...params);
}
function getUserBookmarks(userId, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    return db
        .prepare(
            `
    SELECT c.id, c.title, c.cover_image, c.type, c.view_count, c.like_count, c.created_at
    FROM bookmarks b JOIN contents c ON b.content_id = c.id
    WHERE b.user_id = ? AND c.status = 'published'
    ORDER BY b.created_at DESC LIMIT ? OFFSET ?
  `
        )
        .all(userId, pageSize, offset);
}
function updateProfile(userId, data) {
    const allowed = ['nickname', 'avatar', 'bio'];
    const sets = [];
    const params = [];
    for (const k of allowed) {
        if (data[k] !== undefined) {
            sets.push(`${k} = ?`);
            params.push(data[k]);
        }
    }
    if (sets.length === 0) {
        return null;
    }
    params.push(userId);
    sets.push("updated_at = datetime('now')");
    db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    return db.prepare('SELECT id, nickname, avatar, role, bio, verified_at, created_at FROM users WHERE id = ?').get(userId);
}
function applyCreator(userId) {
    db.prepare("UPDATE users SET role = 'creator', verified_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND role = 'user'").run(userId);
    return db.prepare('SELECT id, nickname, avatar, role, bio, verified_at, created_at FROM users WHERE id = ?').get(userId);
}
function applyShopAdmin(userId) {
    db.prepare("UPDATE users SET role = 'shop_admin', verified_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(userId);
    return db.prepare('SELECT id, nickname, avatar, role, bio, verified_at FROM users WHERE id = ?').get(userId);
}
function followUser(followerId, followingId) {
    const target = db.prepare('SELECT id FROM users WHERE id = ?').get(followingId);
    if (!target) {
        return {
            ok: false,
            message: '用户不存在'
        };
    }
    const exists = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(followerId, followingId);
    if (exists) {
        return {
            ok: false,
            message: '已关注'
        };
    }
    db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(followerId, followingId);
    return {
        ok: true
    };
}
function unfollowUser(followerId, followingId) {
    db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(followerId, followingId);
}
function getFollowStatus(followerId, followingId) {
    const row = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(followerId, followingId);
    return !!row;
}
module.exports = {
    getUserById,
    getUserContents,
    getUserBookmarks,
    updateProfile,
    applyCreator,
    applyShopAdmin,
    followUser,
    unfollowUser,
    getFollowStatus
};
