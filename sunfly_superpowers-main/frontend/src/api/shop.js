import client from './client.js';
export function getProducts(params = {}) {
    return client.get('/products', {
        params
    });
}
export function getProduct(id) {
    return client.get(`/products/${id}`);
}
export function getCart() {
    return client.get('/cart');
}
export function addToCart(productId, quantity = 1) {
    return client.post('/cart/items', {
        product_id: productId,
        quantity
    });
}
export function updateCartItem(itemId, quantity) {
    return client.put(`/cart/items/${itemId}`, {
        quantity
    });
}
export function removeCartItem(itemId) {
    return client.delete(`/cart/items/${itemId}`);
}
export function checkout(data = {}) {
    return client.post('/orders', data);
}
export function getOrders(params = {}) {
    return client.get('/orders', {
        params
    });
}
export function getOrder(id) {
    return client.get(`/orders/${id}`);
}
export function getAddresses() {
    return client.get('/addresses');
}
export function createAddress(data) {
    return client.post('/addresses', data);
}
export function updateAddress(id, data) {
    return client.put(`/addresses/${id}`, data);
}
export function deleteAddress(id) {
    return client.delete(`/addresses/${id}`);
}
