const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const shopService = require('../services/shop');
const db = require('../db/connection');

// GET /api/products
router.get('/products', (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const products = shopService.getProducts(page);
    success(res, {
        products,
        page
    });
});

// GET /api/products/:id
router.get('/products/:id', (req, res) => {
    const product = shopService.getProduct(parseInt(req.params.id, 10));
    if (!product) {
        return fail(res, '商品不存在', 404);
    }
    success(res, {
        product
    });
});

// GET /api/cart
router.get('/cart', auth, (req, res) => {
    const items = shopService.getCart(req.user.id);
    success(res, {
        items
    });
});

// POST /api/cart/items
router.post('/cart/items', auth, (req, res) => {
    const { product_id, quantity } = req.body;
    if (!product_id) {
        return fail(res, '缺少商品ID', 422);
    }
    const result = shopService.addToCart(req.user.id, product_id, quantity || 1);
    if (result && result.error) {
        return fail(res, result.error, 400);
    }
    const items = shopService.getCart(req.user.id);
    success(
        res,
        {
            items
        },
        '已加入购物车'
    );
});

// PUT /api/cart/items/:id
router.put('/cart/items/:id', auth, (req, res) => {
    shopService.updateCartItem(parseInt(req.params.id, 10), req.body.quantity || 0);
    const items = shopService.getCart(req.user.id);
    success(res, {
        items
    });
});

// DELETE /api/cart/items/:id
router.delete('/cart/items/:id', auth, (req, res) => {
    shopService.removeCartItem(parseInt(req.params.id, 10));
    const items = shopService.getCart(req.user.id);
    success(res, {
        items
    });
});

// POST /api/orders
router.post('/orders', auth, (req, res) => {
    const { address, remark, invoice } = req.body;
    const result = shopService.checkout(req.user.id, {
        address,
        remark,
        invoice
    });
    if (result === null) {
        return fail(res, '购物车为空', 400);
    }
    if (result.error) {
        return fail(res, result.error, 400);
    }
    success(
        res,
        {
            order_id: result
        },
        '下单成功',
        201
    );
});

// GET /api/orders
router.get('/orders', auth, (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const orders = shopService.getOrders(req.user.id, page);
    success(res, {
        orders,
        page
    });
});

// GET /api/orders/:id
router.get('/orders/:id', auth, (req, res) => {
    const order = shopService.getOrder(parseInt(req.params.id, 10));
    if (!order) {
        return fail(res, '订单不存在', 404);
    }
    success(res, {
        order
    });
});

// Address CRUD
router.get('/addresses', auth, (req, res) => {
    const addrs = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC').all(req.user.id);
    success(res, {
        addresses: addrs
    });
});
router.post('/addresses', auth, (req, res) => {
    const { name, phone, province, city, district, detail, is_default } = req.body;
    if (!name || !phone || !province || !city || !district || !detail) {
        return fail(res, '请填写完整地址信息', 422);
    }
    if (is_default) {
        db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
    }
    const r = db
        .prepare('INSERT INTO addresses (user_id,name,phone,province,city,district,detail,is_default) VALUES (?,?,?,?,?,?,?,?)')
        .run(req.user.id, name, phone, province, city, district, detail, is_default ? 1 : 0);
    success(
        res,
        {
            id: r.lastInsertRowid
        },
        '地址已保存',
        201
    );
});
router.put('/addresses/:id', auth, (req, res) => {
    const addr = db.prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.id);
    if (!addr) {
        return fail(res, '地址不存在', 404);
    }
    const { name, phone, province, city, district, detail, is_default } = req.body;
    if (is_default) {
        db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
    }
    db.prepare(
        'UPDATE addresses SET name=COALESCE(?,name), phone=COALESCE(?,phone), province=COALESCE(?,province), city=COALESCE(?,city), district=COALESCE(?,district), detail=COALESCE(?,detail), is_default=COALESCE(?,is_default) WHERE id = ?'
    ).run(name, phone, province, city, district, detail, is_default ? 1 : 0, parseInt(req.params.id));
    success(res, {}, '已更新');
});
router.delete('/addresses/:id', auth, (req, res) => {
    db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(parseInt(req.params.id), req.user.id);
    success(res, {}, '已删除');
});

// GET /api/products/:id/reviews
router.get('/products/:id/reviews', (req, res) => {
    const productId = parseInt(req.params.id, 10);
    const reviews = db
        .prepare(
            `
    SELECT pr.*, u.nickname as user_nickname, u.avatar as user_avatar
    FROM product_reviews pr JOIN users u ON pr.user_id = u.id
    WHERE pr.product_id = ? ORDER BY pr.created_at DESC
  `
        )
        .all(productId);
    success(res, {
        reviews
    });
});
module.exports = router;
