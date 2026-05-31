const db = require('../db/connection');
function getProducts(page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    return db.prepare('SELECT * FROM products ORDER BY created_at DESC LIMIT ? OFFSET ?').all(pageSize, offset);
}
function getProduct(id) {
    return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}
function getCart(userId) {
    const items = db
        .prepare(
            `
    SELECT ci.id, ci.quantity, ci.product_id, p.title, p.image, p.price, p.stock
    FROM cart_items ci JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = ?
  `
        )
        .all(userId);
    return items;
}
function addToCart(userId, productId, quantity = 1) {
    const product = db.prepare('SELECT stock, status FROM products WHERE id = ?').get(productId);
    if (!product || product.status === 'removed') {
        return {
            error: '商品已下架'
        };
    }
    const existing = db.prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?').get(userId, productId);
    const currentQty = existing ? existing.quantity : 0;
    const newQty = currentQty + quantity;
    if (newQty > product.stock) {
        return {
            error: `库存不足，仅剩 ${product.stock} 件`
        };
    }
    if (existing) {
        db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?').run(quantity, existing.id);
    } else {
        db.prepare('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)').run(userId, productId, quantity);
    }
    return getCart(userId);
}
function updateCartItem(itemId, quantity) {
    if (quantity <= 0) {
        db.prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
    } else {
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, itemId);
    }
}
function removeCartItem(itemId) {
    db.prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
}
function checkout(userId, { address, remark, invoice } = {}) {
    const items = getCart(userId);
    if (!items || items.length === 0) {
        return null;
    }

    // Validate stock and check for removed products
    for (const item of items) {
        const product = db.prepare('SELECT stock, status FROM products WHERE id = ?').get(item.product_id);
        if (!product || product.status === 'removed') {
            return {
                error: `商品「${item.title}」已下架`
            };
        }
        if (item.quantity > product.stock) {
            return {
                error: `商品「${item.title}」库存不足，仅剩 ${product.stock} 件`
            };
        }
    }
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const title = items.map((i) => i.title).join('、');
    const order = db
        .prepare(`INSERT INTO orders (user_id, title, amount, status, address, remark, invoice) VALUES (?, ?, ?, 'pending', ?, ?, ?)`)
        .run(userId, title, total, address ? JSON.stringify(address) : '{}', remark || '', invoice ? JSON.stringify(invoice) : '');
    const insItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
    const decStock = db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?');
    for (const item of items) {
        insItem.run(order.lastInsertRowid, item.product_id, item.quantity, item.price);
        decStock.run(item.quantity, item.product_id);
    }
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
    return order.lastInsertRowid;
}
function getOrders(userId, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    return db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?').all(userId, pageSize, offset);
}
function getOrder(id) {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
        return null;
    }
    order.items = db
        .prepare(
            `
    SELECT oi.*, p.title, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?
  `
        )
        .all(id);
    return order;
}
module.exports = {
    getProducts,
    getProduct,
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    checkout,
    getOrders,
    getOrder
};
