const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { processPayment } = require('../services/payment');
router.post('/pay', auth, (req, res) => {
    const { order_id, method } = req.body;
    if (!order_id || !['alipay', 'wechat'].includes(method)) {
        return fail(res, '参数错误', 422);
    }
    const result = processPayment(order_id, method);
    if (!result.ok) {
        return fail(res, result.message, 400);
    }
    success(
        res,
        {
            transaction_id: result.transaction_id
        },
        '支付成功'
    );
});
router.post('/notify/alipay', (req, res) => success(res, {}, 'ok'));
router.post('/notify/wechat', (req, res) => success(res, {}, 'ok'));
module.exports = router;
