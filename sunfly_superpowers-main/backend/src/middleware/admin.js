const { fail } = require('../utils/response');
function requireAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
        return fail(res, '需要管理员权限', 403);
    }
    next();
}
module.exports = {
    requireAdmin
};
