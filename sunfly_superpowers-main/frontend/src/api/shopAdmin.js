import client from './client.js';
export function getDashboard() {
    return client.get('/shop-admin/dashboard');
}
export function adminGetProducts(page) {
    return client.get('/shop-admin/products', {
        params: {
            page
        }
    });
}
export function adminGetProduct(id) {
    return client.get(`/shop-admin/products/${id}`);
}
export function adminCreateProduct(data) {
    return client.post('/shop-admin/products', data);
}
export function adminUpdateProduct(id, data) {
    return client.put(`/shop-admin/products/${id}`, data);
}
export function adminDeleteProduct(id) {
    return client.delete(`/shop-admin/products/${id}`);
}
export function adminGetOrders(status, page) {
    return client.get('/shop-admin/orders', {
        params: {
            status,
            page
        }
    });
}
export function adminGetOrder(id) {
    return client.get(`/shop-admin/orders/${id}`);
}
export function shipOrder(id) {
    return client.put(`/shop-admin/orders/${id}/ship`);
}
export function refundOrder(id) {
    return client.put(`/shop-admin/orders/${id}/refund`);
}
export function pay(orderId, method) {
    return client.post('/payment/pay', {
        order_id: orderId,
        method
    });
}
