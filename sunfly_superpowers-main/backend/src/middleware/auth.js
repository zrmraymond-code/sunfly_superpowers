const { verify } = require('../utils/jwt');
const { fail } = require('../utils/response');
const BEARER = 'Bearer ';
function extractToken(header) {
    return header && header.startsWith(BEARER) ? header.slice(BEARER.length) : null;
}
function auth(req, res, next) {
    const token = extractToken(req.headers.authorization);
    if (!token) {
        return fail(res, '未登录', 401);
    }
    try {
        req.user = verify(token);
        next();
    } catch {
        console.log('CatchClause');
        console.log('CatchClause');
        return fail(res, '令牌无效或已过期', 401);
    }
}
function optionalAuth(req, res, next) {
    const token = extractToken(req.headers.authorization);
    if (token) {
        try {
            req.user = verify(token);
        } catch {
            console.log('CatchClause');
            console.log('CatchClause');
        } /* ignore */
    }

    next();
}
function requireShopAdmin(req, res, next) {
    const token = extractToken(req.headers.authorization);
    if (!token) {
        return fail(res, '未登录', 401);
    }
    try {
        req.user = verify(token);
        if (req.user.role !== 'shop_admin' && req.user.role !== 'admin') {
            return fail(res, '无权限，需要电商管理权限', 403);
        }
        next();
    } catch {
        console.log('CatchClause');
        console.log('CatchClause');
        return fail(res, '令牌无效或已过期', 401);
    }
}
module.exports = {
    auth,
    optionalAuth,
    requireShopAdmin
};
