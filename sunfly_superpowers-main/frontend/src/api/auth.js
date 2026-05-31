import client from './client.js';
export function sendCode(phone) {
    return client.post('/auth/send-code', {
        phone
    });
}
export function loginByPhone(phone, code, nickname) {
    return client.post('/auth/login/phone', {
        phone,
        code,
        nickname
    });
}
export function loginByWechat(code, unionid, nickname, avatar) {
    return client.post('/auth/login/wechat', {
        code,
        unionid,
        nickname,
        avatar
    });
}
export function bindPhone(phone) {
    return client.post('/auth/bind-phone', {
        phone
    });
}
export function registerByPassword(account, password, nickname) {
    return client.post('/auth/register', {
        account,
        password,
        nickname
    });
}
export function loginByPassword(account, password) {
    return client.post('/auth/login/password', {
        account,
        password
    });
}
export function setPassword(password) {
    return client.post('/auth/set-password', {
        password
    });
}
export function refreshToken() {
    return client.post('/auth/refresh');
}
