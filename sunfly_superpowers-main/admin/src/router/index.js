import { createRouter, createWebHistory } from 'vue-router';
const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('../pages/LoginPage.vue')
    },
    {
        path: '/',
        component: () => import('../components/AdminLayout.vue'),
        children: [
            {
                path: '',
                name: 'Dashboard',
                component: () => import('../pages/DashboardPage.vue')
            },
            {
                path: 'review',
                name: 'Review',
                component: () => import('../pages/ReviewPage.vue')
            },
            {
                path: 'review/:id',
                name: 'ReviewDetail',
                component: () => import('../pages/ReviewDetailPage.vue')
            },
            {
                path: 'users',
                name: 'Users',
                component: () => import('../pages/UsersPage.vue')
            },
            {
                path: 'tags',
                name: 'Tags',
                component: () => import('../pages/TagsPage.vue')
            }
        ]
    }
];
export default createRouter({
    history: createWebHistory(),
    routes
});
