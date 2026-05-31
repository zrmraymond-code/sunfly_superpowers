import { defineStore } from 'pinia';
export const useAdminStore = defineStore('admin', {
    state: () => ({
        token: localStorage.getItem('admin_token') || '',
        isLoggedIn: !!localStorage.getItem('admin_token')
    }),
    actions: {
        setToken(token) {
            this.token = token;
            this.isLoggedIn = true;
            localStorage.setItem('admin_token', token);
        },
        logout() {
            this.token = '';
            this.isLoggedIn = false;
            localStorage.removeItem('admin_token');
        }
    }
});
