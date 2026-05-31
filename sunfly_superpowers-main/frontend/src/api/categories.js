import client from './client.js';
export function getCategories(params = {}) {
    return client.get('/categories', {
        params
    });
}
export function getCategory(id) {
    return client.get(`/categories/${id}`);
}
export function getCategoryContents(id, params = {}) {
    return client.get(`/categories/${id}/contents`, {
        params
    });
}
export function getFishFlies(id) {
    return client.get(`/categories/${id}/flies`);
}
