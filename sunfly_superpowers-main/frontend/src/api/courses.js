import client from './client.js';
export function getCourses(params = {}) {
    return client.get('/courses', {
        params
    });
}
export function getCourse(id) {
    return client.get(`/courses/${id}`);
}
export function enrollCourse(id) {
    return client.post(`/courses/${id}/enroll`);
}
export function getMyCourses(params = {}) {
    return client.get('/users/me/courses', {
        params
    });
}
