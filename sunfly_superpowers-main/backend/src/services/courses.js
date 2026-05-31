const db = require('../db/connection');
function getCourses({ category, free } = {}, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    let sql = 'SELECT * FROM courses WHERE 1=1';
    const params = [];
    if (free !== undefined && free !== '') {
        sql += ' AND is_free = ?';
        params.push(free === true || free === 'true' ? 1 : 0);
    }
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);
    return db.prepare(sql).all(...params);
}
function getCourse(id) {
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(id);
    if (!course) {
        return null;
    }
    course.chapters = JSON.parse(course.chapters || '[]');
    return course;
}
function enrollCourse(userId, courseId) {
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        return {
            ok: false,
            message: '课程不存在'
        };
    }
    const existing = db.prepare('SELECT id FROM course_enrollments WHERE user_id = ? AND course_id = ?').get(userId, courseId);
    if (existing) {
        return {
            ok: true,
            message: '已报名'
        };
    }
    db.prepare('INSERT INTO course_enrollments (user_id, course_id) VALUES (?, ?)').run(userId, courseId);
    db.prepare('UPDATE courses SET enroll_count = enroll_count + 1 WHERE id = ?').run(courseId);
    return {
        ok: true,
        message: '报名成功'
    };
}
function getMyCourses(userId, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    return db
        .prepare(
            `
    SELECT c.* FROM courses c
    JOIN course_enrollments ce ON c.id = ce.course_id
    WHERE ce.user_id = ?
    ORDER BY ce.created_at DESC LIMIT ? OFFSET ?
  `
        )
        .all(userId, pageSize, offset);
}
module.exports = {
    getCourses,
    getCourse,
    enrollCourse,
    getMyCourses
};
