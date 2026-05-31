const db = require('../db/connection');
function getDashboard() {
    const today = new Date().toISOString().slice(0, 10);
    const weekAgo = new Date(Date.now() - 604800000).toISOString().slice(0, 10);
    const monthAgo = new Date(Date.now() - 2592000000).toISOString().slice(0, 10);
    const todayOrders = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(amount),0) as total FROM orders WHERE status != 'cancelled' AND date(created_at) = ?").get(today);
    const weekOrders = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(amount),0) as total FROM orders WHERE status != 'cancelled' AND date(created_at) >= ?").get(weekAgo);
    const monthOrders = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(amount),0) as total FROM orders WHERE status != 'cancelled' AND date(created_at) >= ?").get(monthAgo);
    const pending = db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'pending'").get();
    const totalProducts = db.prepare("SELECT COUNT(*) as c FROM products WHERE status != 'removed'").get();
    return {
        today_orders: todayOrders.c,
        today_amount: todayOrders.total || 0,
        week_orders: weekOrders.c,
        week_amount: weekOrders.total || 0,
        month_orders: monthOrders.c,
        month_amount: monthOrders.total || 0,
        pending_orders: pending.c,
        total_products: totalProducts.c
    };
}
function adminGetProduct(id) {
    return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}
function adminGetProducts(page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    return db.prepare("SELECT * FROM products WHERE status != 'removed' ORDER BY created_at DESC LIMIT ? OFFSET ?").all(pageSize, offset);
}
function adminCreateProduct(data) {
    const { title, description, images, price, original_price, stock, specs, params, detail_html, shipping_from, free_shipping, badges, model_3d_url } = data;
    const r = db
        .prepare(
            `INSERT INTO products (title,description,image,images,price,original_price,stock,specs,params,detail_html,shipping_from,free_shipping,badges,model_3d_url,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,'published')`
        )
        .run(
            title || '',
            description || '',
            (images && JSON.parse(images).length ? JSON.parse(images)[0] : null) || '',
            images || '[]',
            price || 0,
            original_price || null,
            stock || 0,
            specs || '[]',
            params || '{}',
            detail_html || '',
            shipping_from || '',
            free_shipping || 0,
            badges || '[]',
            model_3d_url || null
        );
    return db.prepare('SELECT * FROM products WHERE id = ?').get(r.lastInsertRowid);
}
function adminUpdateProduct(id, data) {
    const sets = [];
    const params = [];
    const fields = ['title', 'description', 'price', 'original_price', 'stock', 'detail_html', 'shipping_from', 'free_shipping', 'model_3d_url'];
    for (const f of fields) {
        if (data[f] !== undefined) {
            sets.push(`${f} = ?`);
            params.push(data[f]);
        }
    }
    if (data.images !== undefined) {
        sets.push('images = ?');
        params.push(JSON.stringify(data.images));
    }
    if (data.specs !== undefined) {
        sets.push('specs = ?');
        params.push(JSON.stringify(data.specs));
    }
    if (data.params !== undefined) {
        sets.push('params = ?');
        params.push(JSON.stringify(data.params));
    }
    if (data.badges !== undefined) {
        sets.push('badges = ?');
        params.push(JSON.stringify(data.badges));
    }
    if (data.status !== undefined) {
        sets.push('status = ?');
        params.push(data.status);
    }
    if (sets.length === 0) {
        return null;
    }
    sets.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE products SET ${sets.join(',')} WHERE id = ?`).run(...params);
    return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}
function adminGetOrders(status, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;
    let sql = 'SELECT o.*, u.nickname as user_nickname FROM orders o JOIN users u ON o.user_id = u.id WHERE 1=1';
    const params = [];
    if (status) {
        sql += ' AND o.status = ?';
        params.push(status);
    }
    sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);
    return db.prepare(sql).all(...params);
}
function adminGetOrder(id) {
    const order = db.prepare('SELECT o.*, u.nickname as user_nickname FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?').get(id);
    if (!order) {
        return null;
    }
    order.items = db.prepare('SELECT oi.*, p.title, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?').all(id);
    return order;
}
function shipOrder(id) {
    db.prepare("UPDATE orders SET status = 'shipped' WHERE id = ? AND status = 'paid'").run(id);
    return adminGetOrder(id);
}
function refundOrder(id) {
    db.prepare("UPDATE orders SET status = 'refunded' WHERE id = ? AND status IN ('paid','shipped')").run(id);
    return adminGetOrder(id);
}
module.exports = {
    getDashboard,
    adminGetProduct,
    adminGetProducts,
    adminCreateProduct,
    adminUpdateProduct,
    adminGetOrders,
    adminGetOrder,
    shipOrder,
    refundOrder
};
