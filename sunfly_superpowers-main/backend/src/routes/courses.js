const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { getCourses, getCourse, enrollCourse, getMyCourses } = require('../services/courses');

// GET /api/courses
router.get('/courses', (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const courses = getCourses(
        {
            category: req.query.category,
            free: req.query.free
        },
        page
    );
    success(res, {
        courses,
        page
    });
});

// GET /api/courses/:id
router.get('/courses/:id', (req, res) => {
    const course = getCourse(parseInt(req.params.id, 10));
    if (!course) {
        return fail(res, '课程不存在', 404);
    }
    success(res, {
        course
    });
});

// POST /api/courses/:id/enroll
router.post('/courses/:id/enroll', auth, (req, res) => {
    const result = enrollCourse(req.user.id, parseInt(req.params.id, 10));
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(res, {}, result.message);
});

// GET /api/users/me/courses (mounted under /api)
router.get('/users/me/courses', auth, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const courses = getMyCourses(req.user.id, page);
    success(res, {
        courses,
        page
    });
});
module.exports = router;
