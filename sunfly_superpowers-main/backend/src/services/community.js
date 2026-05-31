const db = require('../db/connection');
function getGroups() {
    return db.prepare('SELECT * FROM groups_table ORDER BY created_at DESC').all();
}
function getGroup(id) {
    return db.prepare('SELECT * FROM groups_table WHERE id = ?').get(id);
}
function getGroupMembers(groupId) {
    return db
        .prepare(
            `
    SELECT u.id, u.nickname, u.avatar, gm.created_at as joined_at
    FROM group_members gm JOIN users u ON gm.user_id = u.id
    WHERE gm.group_id = ? ORDER BY gm.created_at DESC
  `
        )
        .all(groupId);
}
function joinGroup(userId, groupId) {
    const group = db.prepare('SELECT * FROM groups_table WHERE id = ?').get(groupId);
    if (!group) {
        return {
            ok: false,
            message: '群不存在'
        };
    }
    const exists = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(groupId, userId);
    if (exists) {
        return {
            ok: false,
            message: '已加入该群'
        };
    }
    db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run(groupId, userId);
    db.prepare('UPDATE groups_table SET member_count = member_count + 1 WHERE id = ?').run(groupId);
    return {
        ok: true,
        message: '加入成功'
    };
}
function leaveGroup(userId, groupId) {
    const exists = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(groupId, userId);
    if (!exists) {
        return {
            ok: false,
            message: '未加入该群'
        };
    }
    db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').run(groupId, userId);
    db.prepare('UPDATE groups_table SET member_count = MAX(0, member_count - 1) WHERE id = ?').run(groupId);
    return {
        ok: true,
        message: '已退出'
    };
}
function isGroupMember(userId, groupId) {
    const row = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(groupId, userId);
    return !!row;
}
function getGuides() {
    return db.prepare('SELECT * FROM guides ORDER BY tour_count DESC').all();
}
function getGuide(id) {
    return db.prepare('SELECT * FROM guides WHERE id = ?').get(id);
}
function bookGuide(userId, guideId, data) {
    const guide = db.prepare('SELECT * FROM guides WHERE id = ?').get(guideId);
    if (!guide) {
        return {
            ok: false,
            message: '导钓不存在'
        };
    }
    const title = `导钓预约: ${guide.nickname} - ${guide.region}`;
    const amount = guide.price;
    const order = db.prepare(`INSERT INTO orders (user_id, title, amount, status) VALUES (?, ?, ?, 'pending')`).run(userId, title, amount);
    return {
        ok: true,
        order_id: order.lastInsertRowid
    };
}
function getEvents() {
    return db.prepare('SELECT * FROM events ORDER BY created_at DESC').all();
}
function getEvent(id) {
    return db.prepare('SELECT * FROM events WHERE id = ?').get(id);
}
function joinEvent(userId, eventId) {
    const exists = db.prepare('SELECT id FROM event_participants WHERE user_id = ? AND event_id = ?').get(userId, eventId);
    if (exists) {
        return {
            ok: false,
            message: '已报名'
        };
    }
    db.prepare('INSERT INTO event_participants (user_id, event_id) VALUES (?, ?)').run(userId, eventId);
    db.prepare('UPDATE events SET participant_count = participant_count + 1 WHERE id = ?').run(eventId);
    return {
        ok: true,
        message: '报名成功'
    };
}
module.exports = {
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
};
