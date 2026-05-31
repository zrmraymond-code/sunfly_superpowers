const db = require('../db/connection');
function rankContents(contents) {
    const now = Date.now();
    return contents
        .map((c) => {
            let score = 0;
            const createdAt = Date.parse(c.created_at + 'Z');
            const hoursAgo = isNaN(createdAt) ? 0 : (now - createdAt) / 3600000;
            score += Math.max(0, 100 - hoursAgo * 0.5);
            score += c.like_count * 3 + c.comment_count * 5 + c.view_count * 0.01;
            return {
                ...c,
                score
            };
        })
        .sort((a, b) => b.score - a.score);
}
function getSeenIds(userId) {
    if (!userId) {
        return [];
    }
    const rows = db.prepare('SELECT content_id FROM user_views WHERE user_id = ? ORDER BY created_at DESC LIMIT 500').all(userId);
    return rows.map((r) => r.content_id);
}
module.exports = {
    rankContents,
    getSeenIds
};
