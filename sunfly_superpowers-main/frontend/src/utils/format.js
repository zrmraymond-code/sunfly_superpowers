export function formatTime(t) {
    if (!t) {
        return '';
    }
    const d = new Date(typeof t === 'string' && !t.includes('T') ? t + 'Z' : t);
    if (isNaN(d.getTime())) {
        return t;
    }
    return (
        d.toLocaleDateString('zh-CN') +
        ' ' +
        d.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        })
    );
}
