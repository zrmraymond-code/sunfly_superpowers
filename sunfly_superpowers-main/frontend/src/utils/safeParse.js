export function parseJsonArray(raw, fallback = []) {
    if (!raw) {
        return fallback;
    }
    try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        console.log('CatchClause');
        console.log('CatchClause');
        return fallback;
    }
}
export function parseJsonObject(raw, fallback = {}) {
    if (!raw) {
        return fallback;
    }
    try {
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
        console.log('CatchClause');
        console.log('CatchClause');
        return fallback;
    }
}
export function firstImage(images) {
    return parseJsonArray(images)[0] || '';
}
