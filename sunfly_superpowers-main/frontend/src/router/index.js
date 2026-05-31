import { createRouter, createWebHistory } from 'vue-router';
const routes = [
    // 知识库
    {
        path: '/',
        name: 'Home',
        component: () => import('../pages/HomePage.vue')
    },
    {
        path: '/content/:id',
        name: 'ContentDetail',
        component: () => import('../pages/ContentDetailPage.vue')
    },
    {
        path: '/publish',
        name: 'Publish',
        component: () => import('../pages/PublishPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/search',
        name: 'Search',
        component: () => import('../pages/SearchPage.vue')
    },
    {
        path: '/fish/:id',
        name: 'FishDetail',
        component: () => import('../pages/FishDetailPage.vue')
    },
    {
        path: '/knowledge/:id',
        name: 'Knowledge',
        component: () => import('../pages/KnowledgePage.vue')
    },
    // 课程
    {
        path: '/courses',
        name: 'Courses',
        component: () => import('../pages/CourseListPage.vue')
    },
    {
        path: '/courses/:id',
        name: 'CourseDetail',
        component: () => import('../pages/CourseDetailPage.vue')
    },
    // 商城
    {
        path: '/shop',
        name: 'Shop',
        component: () => import('../pages/ShopPage.vue')
    },
    {
        path: '/shop/:id',
        name: 'ProductDetail',
        component: () => import('../pages/ProductDetailPage.vue')
    },
    {
        path: '/cart',
        name: 'Cart',
        component: () => import('../pages/CartPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    // 结算 & 支付
    {
        path: '/checkout',
        name: 'Checkout',
        component: () => import('../pages/CheckoutPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/pay/:id',
        name: 'Pay',
        component: () => import('../pages/PayPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    // 社群
    {
        path: '/community',
        name: 'Community',
        component: () => import('../pages/CommunityPage.vue')
    },
    {
        path: '/group/:id',
        name: 'GroupDetail',
        component: () => import('../pages/GroupDetailPage.vue')
    },
    {
        path: '/guide/:id',
        name: 'GuideDetail',
        component: () => import('../pages/GuideDetailPage.vue')
    },
    {
        path: '/event/:id',
        name: 'EventDetail',
        component: () => import('../pages/EventDetailPage.vue')
    },
    // 用户系统
    {
        path: '/profile',
        name: 'Profile',
        component: () => import('../pages/ProfilePage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/profile/edit',
        name: 'ProfileEdit',
        component: () => import('../pages/ProfileEditPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/settings',
        name: 'Settings',
        component: () => import('../pages/SettingsPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/address',
        name: 'AddressList',
        component: () => import('../pages/AddressListPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/user/:id',
        name: 'UserPage',
        component: () => import('../pages/UserPage.vue')
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../pages/LoginPage.vue')
    },
    {
        path: '/notifications',
        name: 'Notifications',
        component: () => import('../pages/NotificationPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    // 订单
    {
        path: '/orders',
        name: 'Orders',
        component: () => import('../pages/OrderListPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/orders/:id',
        name: 'OrderDetail',
        component: () => import('../pages/OrderDetailPage.vue'),
        meta: {
            requiresAuth: true
        }
    },
    // 商城管理
    {
        path: '/shop-admin',
        name: 'ShopAdminDashboard',
        component: () => import('../pages/ShopAdminDashboard.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/shop-admin/products',
        name: 'ShopAdminProducts',
        component: () => import('../pages/ShopAdminProducts.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/shop-admin/products/:id',
        name: 'ShopAdminProductEdit',
        component: () => import('../pages/ShopAdminProductEdit.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/shop-admin/orders',
        name: 'ShopAdminOrders',
        component: () => import('../pages/ShopAdminOrders.vue'),
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/shop-admin/orders/:id',
        name: 'ShopAdminOrderDetail',
        component: () => import('../pages/ShopAdminOrderDetail.vue'),
        meta: {
            requiresAuth: true
        }
    }
];
const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior() {
        return {
            top: 0
        };
    }
});
export default router;
