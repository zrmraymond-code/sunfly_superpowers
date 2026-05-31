import client from './client.js';
export function getUserProfile() {
    return client.get('/users/me');
}
export function updateProfile(data) {
    return client.put('/users/me', data);
}
export function getUserPage(id) {
    return client.get(`/users/${id}`);
}
export function getUserContents(page = 1) {
    return client.get('/users/me/contents', {
        params: {
            page
        }
    });
}
export function getUserBookmarks(page = 1) {
    return client.get('/users/me/bookmarks', {
        params: {
            page
        }
    });
}
export function getNotifications(page = 1) {
    return client.get('/notifications', {
        params: {
            page
        }
    });
}
export function readAllNotifications() {
    return client.put('/notifications/read-all');
}
export function applyShopAdmin() {
    return client.post('/users/me/apply-shop-admin');
}
export function followUser(id) {
    return client.post(`/users/${id}/follow`);
}
export function unfollowUser(id) {
    return client.delete(`/users/${id}/follow`);
}
