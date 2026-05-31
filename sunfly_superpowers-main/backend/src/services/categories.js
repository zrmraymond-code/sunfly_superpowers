const db = require('../db/connection');
function getCategoryTree(type) {
    let stmt = type
        ? db.prepare('SELECT * FROM categories WHERE parent_id IS NULL AND type = ? ORDER BY sort_order')
        : db.prepare('SELECT * FROM categories WHERE parent_id IS NULL ORDER BY sort_order');
    const rows = type ? stmt.all(type) : stmt.all();
    return rows.map((p) => ({
        ...p,
        children: db.prepare('SELECT * FROM categories WHERE parent_id = ? ORDER BY sort_order').all(p.id)
    }));
}
function getCategory(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
}
function getCategoryContents(categoryId, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    const cat = getCategory(categoryId);
    if (!cat) {
        return [];
    }
    let query;
    let params;
    if (cat.parent_id === null) {
        const childIds = db
            .prepare('SELECT id FROM categories WHERE parent_id = ?')
            .all(categoryId)
            .map((c) => c.id);
        const allIds = [categoryId, ...childIds];
        const placeholders = allIds.map(() => '?').join(',');
        query = `SELECT c.*, u.nickname as author_nickname, u.avatar as author_avatar
      FROM contents c LEFT JOIN users u ON c.user_id = u.id
      WHERE c.category_id IN (${placeholders}) AND c.status = 'published'
      ORDER BY c.created_at DESC LIMIT ? OFFSET ?`;
        params = [...allIds, pageSize, offset];
    } else {
        query = `SELECT c.*, u.nickname as author_nickname, u.avatar as author_avatar
      FROM contents c LEFT JOIN users u ON c.user_id = u.id
      WHERE c.category_id = ? AND c.status = 'published'
      ORDER BY c.created_at DESC LIMIT ? OFFSET ?`;
        params = [categoryId, pageSize, offset];
    }
    return db.prepare(query).all(...params);
}
function getFishFlies(fishId) {
    return db
        .prepare(
            `
    SELECT c.id, c.title, c.cover_image, c.like_count, c.view_count, c.type, ff.sort_order,
           cat.name as tying_category, cat.id as tying_category_id,
           cat.cover_image as tying_cover
    FROM fish_flies ff JOIN contents c ON ff.content_id = c.id
    LEFT JOIN categories cat ON c.category_id = cat.id
    WHERE ff.fish_id = ? AND c.status = 'published'
    ORDER BY ff.sort_order ASC
  `
        )
        .all(fishId);
}
function addFishFly(fishId, contentId, sortOrder = 0) {
    db.prepare('INSERT OR IGNORE INTO fish_flies (fish_id, content_id, sort_order) VALUES (?, ?, ?)').run(fishId, contentId, sortOrder);
}
function removeFishFly(fishId, contentId) {
    db.prepare('DELETE FROM fish_flies WHERE fish_id = ? AND content_id = ?').run(fishId, contentId);
}
module.exports = {
    getCategoryTree,
    getCategory,
    getCategoryContents,
    getFishFlies,
    addFishFly,
    removeFishFly
};
