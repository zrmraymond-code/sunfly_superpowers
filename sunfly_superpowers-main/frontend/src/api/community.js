import client from './client.js';
export function getGroups(params = {}) {
    return client.get('/groups', {
        params
    });
}
export function getGroup(id) {
    return client.get(`/groups/${id}`);
}
export function joinGroup(id) {
    return client.post(`/groups/${id}/join`);
}
export function leaveGroup(id) {
    return client.post(`/groups/${id}/leave`);
}
export function getGuides(params = {}) {
    return client.get('/guides', {
        params
    });
}
export function getGuide(id) {
    return client.get(`/guides/${id}`);
}
export function bookGuide(id, data) {
    return client.post(`/guides/${id}/book`, data);
}
export function getEvents(params = {}) {
    return client.get('/events', {
        params
    });
}
export function getEvent(id) {
    return client.get(`/events/${id}`);
}
export function joinEvent(id) {
    return client.post(`/events/${id}/join`);
}
