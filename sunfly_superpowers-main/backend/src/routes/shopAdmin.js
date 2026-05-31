const express = require('express');
const router = express.Router();
const { requireShopAdmin } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const s = require('../services/shopAdmin');
router.get('/dashboard', requireShopAdmin, (req, res) => success(res, s.getDashboard()));
router.get('/products', requireShopAdmin, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    success(res, {
        products: s.adminGetProducts(page),
        page
    });
});
router.get('/products/:id', requireShopAdmin, (req, res) => {
    const p = s.adminGetProduct(parseInt(req.params.id, 10));
    if (!p) {
        return fail(res, '商品不存在', 404);
    }
    success(res, {
        product: p
    });
});
router.post('/products', requireShopAdmin, (req, res) => {
    const p = s.adminCreateProduct(req.body);
    success(
        res,
        {
            product: p
        },
        '商品已创建',
        201
    );
});
router.put('/products/:id', requireShopAdmin, (req, res) => {
    const p = s.adminUpdateProduct(parseInt(req.params.id, 10), req.body);
    if (!p) {
        return fail(res, '无有效更新字段', 400);
    }
    success(
        res,
        {
            product: p
        },
        '已更新'
    );
});
router.delete('/products/:id', requireShopAdmin, (req, res) => {
    s.adminUpdateProduct(parseInt(req.params.id, 10), {
        status: 'removed'
    });
    success(res, {}, '已删除');
});
router.get('/orders', requireShopAdmin, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    success(res, {
        orders: s.adminGetOrders(req.query.status, page),
        page
    });
});
router.get('/orders/:id', requireShopAdmin, (req, res) => {
    const o = s.adminGetOrder(parseInt(req.params.id, 10));
    if (!o) {
        return fail(res, '订单不存在', 404);
    }
    success(res, {
        order: o
    });
});
router.put('/orders/:id/ship', requireShopAdmin, (req, res) => {
    const o = s.shipOrder(parseInt(req.params.id, 10));
    if (!o) {
        return fail(res, '仅已支付订单可发货', 400);
    }
    success(
        res,
        {
            order: o
        },
        '已发货'
    );
});
router.put('/orders/:id/refund', requireShopAdmin, (req, res) => {
    const o = s.refundOrder(parseInt(req.params.id, 10));
    if (!o) {
        return fail(res, '仅已支付/已发货订单可退款', 400);
    }
    success(
        res,
        {
            order: o
        },
        '已退款'
    );
});
module.exports = router;
