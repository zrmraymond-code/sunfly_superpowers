const db = require('../db/connection');
const feed = require('./feed');
const { getPagination } = require('../utils/pagination');
function notifyContentOwner(contentId, actorId, type) {
    const content = db.prepare('SELECT user_id FROM contents WHERE id = ?').get(contentId);
    if (content && content.user_id !== actorId) {
        db.prepare('INSERT INTO notifications (user_id, type, content_id, from_user_id) VALUES (?, ?, ?, ?)').run(content.user_id, type, contentId, actorId);
    }
}
function createContent(userId, data) {
    const { title, body, type, cover_image, video_url, tag_ids } = data;
    const result = db
        .prepare(
            `
    INSERT INTO contents (user_id, title, body, type, cover_image, video_url, status)
    VALUES (?, ?, ?, ?, ?, ?, 'pending')
  `
        )
        .run(userId, title, JSON.stringify(body || {}), type || 'article', cover_image || '', video_url || '');
    if (tag_ids && tag_ids.length > 0) {
        const insert = db.prepare('INSERT OR IGNORE INTO content_tags (content_id, tag_id) VALUES (?, ?)');
        for (const tid of tag_ids) {
            insert.run(result.lastInsertRowid, tid);
        }
    }
    return getContent(result.lastInsertRowid);
}
function getContent(id, currentUserId) {
    const content = db
        .prepare(
            `
    SELECT c.*, u.nickname as author_nickname, u.avatar as author_avatar, u.role as author_role,
           cat.name as category_name, pcat.name as parent_category_name
    FROM contents c JOIN users u ON c.user_id = u.id
    LEFT JOIN categories cat ON c.category_id = cat.id
    LEFT JOIN categories pcat ON cat.parent_id = pcat.id
    WHERE c.id = ?
  `
        )
        .get(id);
    if (!content) {
        return null;
    }
    content.body = JSON.parse(content.body);
    content.tags = db
        .prepare(
            `
    SELECT t.id, t.name FROM tags t JOIN content_tags ct ON t.id = ct.tag_id WHERE ct.content_id = ?
  `
        )
        .all(id);
    if (currentUserId) {
        content.is_liked = !!db.prepare('SELECT id FROM likes WHERE user_id = ? AND content_id = ?').get(currentUserId, id);
        content.is_bookmarked = !!db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND content_id = ?').get(currentUserId, id);
    }
    return content;
}
function getFeed(userId, page = 1, pageSize = 20, categoryId = null) {
    const offset = (page - 1) * pageSize;
    const params = [];
    const seenClause = userId ? 'AND c.id NOT IN (SELECT content_id FROM user_views WHERE user_id = ?)' : '';
    if (userId) {
        params.push(userId);
    }
    const categoryClause = categoryId ? 'AND c.category_id = ?' : '';
    if (categoryId) {
        params.push(categoryId);
    }
    params.push(pageSize, offset);
    const query = `
    SELECT c.id, c.title, c.cover_image, c.type, c.view_count, c.like_count, c.comment_count, c.created_at,
           u.nickname as author_nickname, u.avatar as author_avatar
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.status = 'published' ${seenClause} ${categoryClause}
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `;
    const contents = db.prepare(query).all(...params);
    return feed.rankContents(contents);
}
function toggleLike(userId, contentId) {
    const existing = db.prepare('SELECT id FROM likes WHERE user_id = ? AND content_id = ?').get(userId, contentId);
    if (existing) {
        db.prepare('DELETE FROM likes WHERE id = ?').run(existing.id);
        db.prepare('UPDATE contents SET like_count = MAX(0, like_count - 1) WHERE id = ?').run(contentId);
        return false;
    }
    db.prepare('INSERT INTO likes (user_id, content_id) VALUES (?, ?)').run(userId, contentId);
    db.prepare('UPDATE contents SET like_count = like_count + 1 WHERE id = ?').run(contentId);
    notifyContentOwner(contentId, userId, 'like');
    return true;
}
function toggleBookmark(userId, contentId) {
    const existing = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND content_id = ?').get(userId, contentId);
    if (existing) {
        db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
        db.prepare('UPDATE contents SET bookmark_count = MAX(0, bookmark_count - 1) WHERE id = ?').run(contentId);
        return false;
    }
    db.prepare('INSERT INTO bookmarks (user_id, content_id) VALUES (?, ?)').run(userId, contentId);
    db.prepare('UPDATE contents SET bookmark_count = bookmark_count + 1 WHERE id = ?').run(contentId);
    return true;
}
function getComments(contentId, page = 1, pageSize = 20) {
    const { offset } = getPagination(
        {
            page
        },
        pageSize
    );
    return db
        .prepare(
            `
    SELECT c.*, u.nickname as user_nickname, u.avatar as user_avatar
    FROM comments c JOIN users u ON c.user_id = u.id
    WHERE c.content_id = ? AND c.parent_id IS NULL
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `
        )
        .all(contentId, pageSize, offset);
}
function addComment(userId, contentId, body, parentId) {
    const result = db.prepare('INSERT INTO comments (user_id, content_id, body, parent_id) VALUES (?, ?, ?, ?)').run(userId, contentId, body, parentId || null);
    db.prepare('UPDATE contents SET comment_count = comment_count + 1 WHERE id = ?').run(contentId);
    notifyContentOwner(contentId, userId, 'comment');
    return db
        .prepare('SELECT c.*, u.nickname as user_nickname, u.avatar as user_avatar FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?')
        .get(result.lastInsertRowid);
}
function incrementView(contentId, userId) {
    db.prepare('UPDATE contents SET view_count = view_count + 1 WHERE id = ?').run(contentId);
    if (userId) {
        db.prepare('INSERT OR IGNORE INTO user_views (user_id, content_id) VALUES (?, ?)').run(userId, contentId);
    }
}
function searchContents(query, page = 1, pageSize = 20) {
    const { offset } = getPagination(
        {
            page
        },
        pageSize
    );
    const pattern = `%${query}%`;
    const rows = db
        .prepare(
            `
    SELECT c.id, c.title, c.cover_image, c.type, c.view_count, c.like_count, c.category_id, u.nickname as author_nickname
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.status = 'published' AND (c.title LIKE ? OR json_extract(c.body, '$.text') LIKE ? OR c.body LIKE ?)
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `
        )
        .all(pattern, pattern, pattern, pageSize, offset);
    const total = db
        .prepare("SELECT COUNT(*) as c FROM contents WHERE status = 'published' AND (title LIKE ? OR json_extract(body, '$.text') LIKE ? OR body LIKE ?)")
        .get(pattern, pattern, pattern);
    return {
        contents: rows,
        total: total.c
    };
}
module.exports = {
    createContent,
    getContent,
    getFeed,
    toggleLike,
    toggleBookmark,
    getComments,
    addComment,
    incrementView,
    searchContents
};
