const db = require('../db/connection');
const crypto = require('crypto');
function processPayment(orderId, method) {
    const order = db.prepare("SELECT * FROM orders WHERE id = ? AND status = 'pending'").get(orderId);
    if (!order) {
        return {
            ok: false,
            message: '订单不存在或已支付'
        };
    }
    const txnId = 'SIM-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex');
    db.prepare("UPDATE orders SET status = 'paid', payment_method = ?, paid_at = datetime('now') WHERE id = ?").run(method, orderId);
    return {
        ok: true,
        transaction_id: txnId
    };
}
module.exports = {
    processPayment
};
