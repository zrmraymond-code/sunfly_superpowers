import client from './client.js';
export function getFeed(page = 1) {
    return client.get('/feed', {
        params: {
            page
        }
    });
}
export function getContent(id) {
    return client.get(`/contents/${id}`);
}
export function createContent(data) {
    return client.post('/contents', data);
}
export function toggleLike(contentId) {
    return client.post(`/contents/${contentId}/like`);
}
export function toggleBookmark(contentId) {
    return client.post(`/contents/${contentId}/bookmark`);
}
export function getComments(contentId, page = 1) {
    return client.get(`/contents/${contentId}/comments`, {
        params: {
            page
        }
    });
}
export function addComment(contentId, body, parentId) {
    return client.post(`/contents/${contentId}/comments`, {
        body,
        parent_id: parentId
    });
}
export function searchContents(q, page = 1) {
    return client.get('/search', {
        params: {
            q,
            page
        }
    });
}
export function uploadFile(file) {
    const form = new FormData();
    form.append('file', file);
    return client.post('/upload', form, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
}
