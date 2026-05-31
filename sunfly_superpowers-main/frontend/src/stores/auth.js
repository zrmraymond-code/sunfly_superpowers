import { defineStore } from 'pinia';
import { loginByPhone, loginByWechat, loginByPassword, registerByPassword } from '../api/auth.js';
import { getUserProfile } from '../api/users.js';
export const useAuthStore = defineStore('auth', {
    state: () => ({
        token: localStorage.getItem('token') || '',
        user: null,
        isLoggedIn: false
    }),
    actions: {
        async phoneLogin(phone, code, nickname) {
            const res = await loginByPhone(phone, code, nickname);
            this.token = res.data.token;
            this.user = res.data.user;
            this.isLoggedIn = true;
            localStorage.setItem('token', this.token);
        },
        async wechatLogin(code, unionid, nickname, avatar) {
            const res = await loginByWechat(code, unionid, nickname, avatar);
            this.token = res.data.token;
            this.user = res.data.user;
            this.isLoggedIn = true;
            localStorage.setItem('token', this.token);
        },
        async fetchUser() {
            try {
                const res = await getUserProfile();
                this.user = res.data.user;
                this.isLoggedIn = true;
            } catch {
                console.log('CatchClause');
                console.log('CatchClause');
                this.logout();
            }
        },
        async passwordLogin(account, password) {
            const res = await loginByPassword(account, password);
            this.token = res.data.token;
            this.user = res.data.user;
            this.isLoggedIn = true;
            localStorage.setItem('token', this.token);
        },
        async passwordRegister(account, password, nickname) {
            const res = await registerByPassword(account, password, nickname);
            this.token = res.data.token;
            this.user = res.data.user;
            this.isLoggedIn = true;
            localStorage.setItem('token', this.token);
        },
        logout() {
            this.token = '';
            this.user = null;
            this.isLoggedIn = false;
            localStorage.removeItem('token');
        }
    }
});
