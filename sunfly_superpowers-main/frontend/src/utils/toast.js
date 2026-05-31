let timer = null;
export function toast(message, duration = 2000) {
    // Remove existing toast
    const existing = document.querySelector('.global-toast');
    if (existing) {
        existing.remove();
    }
    if (timer) {
        clearTimeout(timer);
    }
    const el = document.createElement('div');
    el.className = 'global-toast';
    el.textContent = message;
    document.body.appendChild(el);

    // Trigger animation
    requestAnimationFrame(() => el.classList.add('show'));
    timer = setTimeout(() => {
        el.classList.remove('show');
        setTimeout(() => el.remove(), 300);
        timer = null;
    }, duration);
}
