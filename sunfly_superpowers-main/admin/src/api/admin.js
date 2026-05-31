import client from './client.js';
export function login(phone, code) {
    return client.post('/auth/login/phone', {
        phone,
        code
    });
}
export function getReviewList(status = 'pending', page = 1) {
    return client.get('/admin/review', {
        params: {
            status,
            page
        }
    });
}
export function reviewContent(id, action, reason) {
    return client.post(`/admin/review/${id}`, {
        action,
        reason
    });
}
export function getUserList(page = 1) {
    return client.get('/admin/users', {
        params: {
            page
        }
    });
}
export function updateUserRole(id, role) {
    return client.put(`/admin/users/${id}/role`, {
        role
    });
}
export function banUser(id) {
    return client.post(`/admin/users/${id}/ban`);
}
export function getStats() {
    return client.get('/admin/stats');
}
export function getTags() {
    return client.get('/tags');
}
