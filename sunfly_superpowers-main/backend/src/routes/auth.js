const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');
const { success, fail } = require('../utils/response');
const { sendSmsCode, loginByPhone, loginByWechat, bindPhone, registerByPassword, loginByPassword, setPassword } = require('../services/auth');
const { sign } = require('../utils/jwt');

// POST /api/auth/send-code
router.post('/send-code', requireFields('phone'), (req, res) => {
    const result = sendSmsCode(req.body.phone);
    if (!result.ok) {
        return fail(res, result.message, 429);
    }
    success(res, {}, '验证码已发送');
});

// POST /api/auth/login/phone
router.post('/login/phone', requireFields('phone', 'code'), (req, res) => {
    const result = loginByPhone(req.body.phone, req.body.code, req.body.nickname);
    if (!result.ok) {
        return fail(res, result.message, 401);
    }
    success(res, {
        token: result.token,
        user: result.user
    });
});

// POST /api/auth/login/wechat
router.post('/login/wechat', (req, res) => {
    const { unionid, nickname, avatar } = req.body;
    if (!unionid) {
        return fail(res, '缺少 unionid');
    }
    const result = loginByWechat(unionid, nickname, avatar);
    success(res, {
        token: result.token,
        user: result.user
    });
});

// POST /api/auth/bind-phone
router.post('/bind-phone', auth, requireFields('phone'), (req, res) => {
    const result = bindPhone(req.user.id, req.body.phone);
    if (!result.ok) {
        return fail(res, result.message, 409);
    }
    success(res, {}, '绑定成功');
});

// POST /api/auth/register
router.post('/register', requireFields('account', 'password'), (req, res) => {
    const result = registerByPassword(req.body.account, req.body.password, req.body.nickname);
    if (!result.ok) {
        return fail(res, result.message, 409);
    }
    success(
        res,
        {
            token: result.token,
            user: result.user
        },
        '注册成功',
        201
    );
});

// POST /api/auth/login/password
router.post('/login/password', requireFields('account', 'password'), (req, res) => {
    const result = loginByPassword(req.body.account, req.body.password);
    if (!result.ok) {
        return fail(res, result.message, 401);
    }
    success(res, {
        token: result.token,
        user: result.user
    });
});

// POST /api/auth/set-password
router.post('/set-password', auth, requireFields('password'), (req, res) => {
    const result = setPassword(req.user.id, req.body.password);
    success(res, {}, '密码设置成功');
});

// POST /api/auth/refresh
router.post('/refresh', auth, (req, res) => {
    const token = sign({
        id: req.user.id,
        role: req.user.role
    });
    success(res, {
        token
    });
});
module.exports = router;
