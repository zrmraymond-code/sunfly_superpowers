# Full Product UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete 6-module product UI with PC sidebar + mobile tab bar responsive layout across 18 pages.

**Architecture:** Shared component system (PageHeader, Sidebar, LoadingSkeleton, EmptyState, ListCard, CourseCard, ProductCard) used by all pages. Responsive breakpoint at 768px switches between sidebar (desktop) and tab bar (mobile). App.vue provides the layout shell.

**Tech Stack:** Vue 3 Composition API, Vue Router, Pinia, Vite, CSS custom properties

**Spec:** `docs/superpowers/specs/2026-05-17-mobile-ui-cleanup-design.md`

---

## File Structure

### New files to create:

```
frontend/src/
├── api/
│   ├── courses.js          # Course API calls
│   ├── shop.js             # Shop/cart/order API calls
│   └── community.js        # Community/guide/event API calls
├── components/
│   ├── Sidebar.vue         # PC sidebar navigation (desktop only)
│   ├── CourseCard.vue      # Course grid item
│   └── ProductCard.vue     # Product grid item
├── pages/
│   ├── CourseListPage.vue
│   ├── CourseDetailPage.vue
│   ├── ShopPage.vue
│   ├── ProductDetailPage.vue
│   ├── CartPage.vue
│   ├── CommunityPage.vue   # Replaces DiscoverPage
│   ├── GuideDetailPage.vue
│   ├── EventDetailPage.vue
│   ├── OrderListPage.vue
│   └── OrderDetailPage.vue
```

### Existing files to modify:

```
frontend/src/
├── App.vue                 # Add responsive layout (sidebar + tabbar)
├── theme.css               # Add sidebar, price, responsive tokens
├── router/index.js         # Add all new routes, remove Discover
├── components/
│   ├── TabBar.vue          # Redesign: 5 tabs, no center button
│   ├── FeedCard.vue        # Polish spacing
│   ├── LoadingSkeleton.vue # Add course/product/detail modes
│   └── ListCard.vue        # Add route prop for flexible linking
├── pages/
│   ├── HomePage.vue        # Use PageHeader, add publish btn, search bar
│   ├── ContentDetailPage.vue # SVG action bar, comment input
│   ├── SearchPage.vue      # Use ListCard, EmptyState
│   ├── ProfilePage.vue     # Stats, tabs, order entry
│   ├── UserPage.vue        # Polish
│   ├── NotificationPage.vue # SVG type icons
│   └── PublishPage.vue     # Use PageHeader
```

### Files to delete:

```
frontend/src/pages/DiscoverPage.vue  # Replaced by CommunityPage
```

---

## Phase 1: Responsive Foundation

### Task 1: Update theme.css with new design tokens

**Files:**
- Modify: `frontend/src/theme.css`

- [ ] **Step 1: Add new tokens to theme.css**

Append after the existing `:root` block's typography section, before the closing `}`:

```css
  /* Responsive layout */
  --sidebar-width: 220px;
  --sidebar-collapsed: 64px;
  --breakpoint: 768px;
  --pc-max-width: 960px;
  --pc-content-padding: 32px;

  /* Price / commerce */
  --price-color: #FF4D4F;
  --free-badge: #52C41A;
  --paid-badge: #FAAD14;

  /* Sidebar */
  --sidebar-bg: #1A1A2E;
  --sidebar-text: rgba(255,255,255,0.7);
  --sidebar-text-active: #FFFFFF;
  --sidebar-hover: rgba(255,255,255,0.08);
  --sidebar-active-bg: rgba(254, 44, 85, 0.15);
```

Add responsive media query at the end of the file (after `::selection`):

```css
@media (min-width: 768px) {
  ::-webkit-scrollbar {
    width: 6px;
    display: block;
  }
  ::-webkit-scrollbar-thumb {
    background: var(--border);
    border-radius: 3px;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/theme.css
git commit -m "style: add sidebar, responsive, commerce design tokens"
```

---

### Task 2: Create Sidebar.vue

**Files:**
- Create: `frontend/src/components/Sidebar.vue`

- [ ] **Step 1: Write Sidebar.vue**

```vue
<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div class="sidebar-header" @click="collapsed = !collapsed">
      <img src="/logo.png" alt="" class="sidebar-logo" />
      <span v-if="!collapsed" class="sidebar-brand">飞钓社区</span>
    </div>
    <nav class="sidebar-nav">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="sidebar-item"
        :class="{ active: isActive(item) }"
      >
        <span class="sidebar-icon" v-html="item.icon"></span>
        <span v-if="!collapsed" class="sidebar-label">{{ item.label }}</span>
      </router-link>
    </nav>
    <div class="sidebar-footer">
      <button class="sidebar-item sidebar-logout" @click="handleLogout">
        <span class="sidebar-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <span v-if="!collapsed" class="sidebar-label">退出登录</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const collapsed = ref(false);

const navItems = [
  {
    path: '/', label: '知识库',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 19.5A2.5 2.5 0 016.5 17H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  },
  {
    path: '/courses', label: '课程',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><polygon points="23 7 16 12 23 17 23 7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="1" y="5" width="15" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/></svg>',
  },
  {
    path: '/shop', label: '商城',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    path: '/community', label: '社群',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    children: ['/community/guide/', '/community/event/'],
  },
  {
    path: '/community/guides', label: '导钓/活动',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="11" r="3" stroke="currentColor" stroke-width="1.8"/></svg>',
  },
  {
    path: '/profile', label: '我的',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/></svg>',
  },
];

function isActive(item) {
  if (route.path === item.path) return true;
  if (item.children?.some(c => route.path.startsWith(c))) return true;
  if (item.path === '/' && route.path === '/') return true;
  return false;
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--sidebar-bg);
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: width 0.2s;
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed);
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}

.sidebar-logo {
  width: 32px;
  height: 32px;
  object-fit: contain;
  border-radius: 8px;
  flex-shrink: 0;
}

.sidebar-brand {
  color: var(--sidebar-text-active);
  font-size: var(--text-lg);
  font-weight: 600;
  white-space: nowrap;
}

.sidebar-nav {
  flex: 1;
  padding: 8px;
  overflow-y: auto;
}

.sidebar-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--sidebar-text);
  text-decoration: none;
  font-size: var(--text-sm);
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
  border: none;
  background: none;
  width: 100%;
  cursor: pointer;
}

.sidebar-item:hover {
  background: var(--sidebar-hover);
  color: var(--sidebar-text-active);
}

.sidebar-item.active {
  background: var(--sidebar-active-bg);
  color: var(--sidebar-text-active);
}

.sidebar-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.sidebar-label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-footer {
  padding: 8px;
  border-top: 1px solid rgba(255,255,255,0.08);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/Sidebar.vue
git commit -m "feat: add Sidebar component for PC navigation"
```

---

### Task 3: Redesign TabBar.vue — 5 tabs, no center button

**Files:**
- Modify: `frontend/src/components/TabBar.vue`

- [ ] **Step 1: Rewrite TabBar.vue**

Replace the entire file with:

```vue
<template>
  <nav class="tab-bar">
    <router-link
      v-for="tab in tabs"
      :key="tab.name"
      :to="tab.path"
      class="tab-item"
      :class="{ active: isActive(tab) }"
    >
      <span class="icon" v-html="tab.icon"></span>
      <span class="label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();

const tabs = [
  {
    name: 'Home', path: '/', label: '首页',
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1v-9.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 21V14h6v7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  },
  {
    name: 'Courses', path: '/courses', label: '课程',
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><polygon points="23 7 16 12 23 17 23 7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="1" y="5" width="15" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/></svg>',
  },
  {
    name: 'Shop', path: '/shop', label: '商城',
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    name: 'Community', path: '/community', label: '社群',
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    name: 'Profile', path: '/profile', label: '我的',
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/></svg>',
  },
];

function isActive(tab) {
  return route.name === tab.name || (route.path === '/' && tab.name === 'Home');
}
</script>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: var(--surface);
  border-top: 0.5px solid var(--border);
  display: flex;
  align-items: center;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 10px;
  position: relative;
  transition: color 0.2s;
  height: 100%;
}

.tab-item.active {
  color: var(--primary);
}

.tab-item.active .label {
  font-weight: 600;
}

.icon {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  margin-bottom: 2px;
}

.icon :deep(svg) {
  display: block;
}

.label {
  font-size: 10px;
  line-height: 1;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/TabBar.vue
git commit -m "refactor: TabBar 5 tabs (首页/课程/商城/社群/我的), no center button"
```

---

### Task 4: Update App.vue for responsive layout

**Files:**
- Modify: `frontend/src/App.vue`

- [ ] **Step 1: Rewrite App.vue**

```vue
<template>
  <div id="app-root" :class="{ 'has-sidebar': isDesktop, 'has-tabbar': isMobile && showTabBar }">
    <Sidebar v-if="isDesktop && !isLoginPage" />
    <main v-if="isDesktop && !isLoginPage" class="pc-content">
      <router-view />
    </main>
    <template v-if="!isDesktop || isLoginPage">
      <router-view />
      <TabBar v-if="showTabBar" />
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import TabBar from './components/TabBar.vue';
import Sidebar from './components/Sidebar.vue';

const route = useRoute();

const windowWidth = ref(window.innerWidth);
const onResize = () => { windowWidth.value = window.innerWidth; };
onMounted(() => window.addEventListener('resize', onResize));
onUnmounted(() => window.removeEventListener('resize', onResize));

const isDesktop = computed(() => windowWidth.value >= 768);
const isLoginPage = computed(() => route.name === 'Login');

const showTabBar = computed(() => {
  return ['Home', 'Courses', 'Shop', 'Community', 'Profile'].some(
    name => route.name === name
  );
});
</script>

<style>
#app-root { min-height: 100vh; }
#app-root.has-tabbar { padding-bottom: 56px; }
#app-root.has-sidebar { padding-left: var(--sidebar-width); }

.pc-content {
  max-width: var(--pc-max-width);
  margin: 0 auto;
  padding: var(--pc-content-padding);
  min-height: 100vh;
}

@media (max-width: 767px) {
  .pc-content { display: none; }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.vue
git commit -m "feat: responsive App.vue — sidebar on desktop, tabbar on mobile"
```

---

### Task 5: Update router with all module routes

**Files:**
- Modify: `frontend/src/router/index.js`

- [ ] **Step 1: Rewrite router/index.js**

```js
import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  // 知识库
  { path: '/', name: 'Home', component: () => import('../pages/HomePage.vue') },
  { path: '/content/:id', name: 'ContentDetail', component: () => import('../pages/ContentDetailPage.vue') },
  { path: '/publish', name: 'Publish', component: () => import('../pages/PublishPage.vue'), meta: { requiresAuth: true } },
  { path: '/search', name: 'Search', component: () => import('../pages/SearchPage.vue') },

  // 课程
  { path: '/courses', name: 'Courses', component: () => import('../pages/CourseListPage.vue') },
  { path: '/courses/:id', name: 'CourseDetail', component: () => import('../pages/CourseDetailPage.vue') },

  // 商城
  { path: '/shop', name: 'Shop', component: () => import('../pages/ShopPage.vue') },
  { path: '/shop/:id', name: 'ProductDetail', component: () => import('../pages/ProductDetailPage.vue') },
  { path: '/cart', name: 'Cart', component: () => import('../pages/CartPage.vue'), meta: { requiresAuth: true } },

  // 社群
  { path: '/community', name: 'Community', component: () => import('../pages/CommunityPage.vue') },
  { path: '/guide/:id', name: 'GuideDetail', component: () => import('../pages/GuideDetailPage.vue') },
  { path: '/event/:id', name: 'EventDetail', component: () => import('../pages/EventDetailPage.vue') },

  // 用户系统
  { path: '/profile', name: 'Profile', component: () => import('../pages/ProfilePage.vue'), meta: { requiresAuth: true } },
  { path: '/user/:id', name: 'UserPage', component: () => import('../pages/UserPage.vue') },
  { path: '/login', name: 'Login', component: () => import('../pages/LoginPage.vue') },
  { path: '/notifications', name: 'Notifications', component: () => import('../pages/NotificationPage.vue'), meta: { requiresAuth: true } },

  // 订单
  { path: '/orders', name: 'Orders', component: () => import('../pages/OrderListPage.vue'), meta: { requiresAuth: true } },
  { path: '/orders/:id', name: 'OrderDetail', component: () => import('../pages/OrderDetailPage.vue'), meta: { requiresAuth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 }; },
});

export default router;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/router/index.js
git commit -m "feat: add all 18 routes for 6 modules"
```

---

### Task 6: Create API files for new modules

**Files:**
- Create: `frontend/src/api/courses.js`
- Create: `frontend/src/api/shop.js`
- Create: `frontend/src/api/community.js`

- [ ] **Step 1: Create courses.js**

```js
import client from './client.js';

export function getCourses(params = {}) {
  return client.get('/courses', { params });
}

export function getCourse(id) {
  return client.get(`/courses/${id}`);
}

export function enrollCourse(id) {
  return client.post(`/courses/${id}/enroll`);
}

export function getMyCourses(params = {}) {
  return client.get('/users/me/courses', { params });
}
```

- [ ] **Step 2: Create shop.js**

```js
import client from './client.js';

export function getProducts(params = {}) {
  return client.get('/products', { params });
}

export function getProduct(id) {
  return client.get(`/products/${id}`);
}

export function getCart() {
  return client.get('/cart');
}

export function addToCart(productId, quantity = 1) {
  return client.post('/cart/items', { product_id: productId, quantity });
}

export function updateCartItem(itemId, quantity) {
  return client.put(`/cart/items/${itemId}`, { quantity });
}

export function removeCartItem(itemId) {
  return client.delete(`/cart/items/${itemId}`);
}

export function checkout() {
  return client.post('/orders');
}

export function getOrders(params = {}) {
  return client.get('/orders', { params });
}

export function getOrder(id) {
  return client.get(`/orders/${id}`);
}
```

- [ ] **Step 3: Create community.js**

```js
import client from './client.js';

export function getGroups(params = {}) {
  return client.get('/groups', { params });
}

export function getGuides(params = {}) {
  return client.get('/guides', { params });
}

export function getGuide(id) {
  return client.get(`/guides/${id}`);
}

export function bookGuide(id, data) {
  return client.post(`/guides/${id}/book`, data);
}

export function getEvents(params = {}) {
  return client.get('/events', { params });
}

export function getEvent(id) {
  return client.get(`/events/${id}`);
}

export function joinEvent(id) {
  return client.post(`/events/${id}/join`);
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/api/courses.js frontend/src/api/shop.js frontend/src/api/community.js
git commit -m "feat: add API modules for courses, shop, community"
```

---

## Phase 2: Existing Pages Cleanup

### Task 7: Update HomePage with PageHeader, publish button, search bar

**Files:**
- Modify: `frontend/src/pages/HomePage.vue`

- [ ] **Step 1: Rewrite HomePage.vue**

```vue
<template>
  <div class="home-page">
    <header class="app-header">
      <PageHeader variant="dark" :show-logo="true">
        <nav class="header-tabs">
          <span v-for="tab in headerTabs" :key="tab" class="header-tab" :class="{ active: activeTab === tab }" @click="activeTab = tab">{{ tab }}</span>
        </nav>
        <template #actions>
          <button class="header-icon-btn" @click="$router.push('/publish')">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
          <button class="header-icon-btn" @click="$router.push('/search')">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#fff" stroke-width="2"/><path d="M16 16l4 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </template>
      </PageHeader>
    </header>

    <div class="feed-content">
      <FeedCard v-if="items.length > 0" :item="items[0]" :featured="true" class="featured-card" />
      <div class="feed-grid" v-if="items.length > 1">
        <FeedCard v-for="item in items.slice(1)" :key="item.id" :item="item" />
      </div>
      <LoadingSkeleton v-if="loading" mode="card" :count="4" />
      <EmptyState v-if="finished && items.length === 0" icon="content" message="暂无内容" />
      <div v-if="finished && items.length > 0" class="finished">— 已经到底了 —</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import FeedCard from '../components/FeedCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { useInfiniteScroll } from '../composables/useInfiniteScroll.js';
import { getFeed } from '../api/contents.js';

const headerTabs = ['推荐', '热门', '关注'];
const activeTab = ref('推荐');

const { items, loading, finished, loadMore } = useInfiniteScroll(getFeed);

function onScroll() {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) {
    loadMore();
  }
}

onMounted(async () => {
  await loadMore();
  window.addEventListener('scroll', onScroll);
});

onUnmounted(() => window.removeEventListener('scroll', onScroll));
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--header-bg);
}

.header-tabs {
  display: flex;
  gap: 24px;
  align-items: center;
}

.header-tab {
  color: rgba(255,255,255,0.6);
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  padding: 4px 0;
  transition: color 0.2s;
  white-space: nowrap;
}

.header-tab.active {
  color: #fff;
  font-weight: 700;
}

.header-tab.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 3px;
  background: var(--primary);
  border-radius: 2px;
}

.header-icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

.feed-content {
  padding: var(--section-gap) var(--page-padding) var(--space-sm);
}

.featured-card {
  margin-bottom: var(--section-gap);
}

.feed-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--section-gap);
}

.finished {
  text-align: center;
  padding: var(--space-xl);
  color: var(--text-dim);
  font-size: var(--text-xs);
}

@media (max-width: 360px) {
  .feed-grid {
    grid-template-columns: 1fr;
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/HomePage.vue
git commit -m "refactor: HomePage with PageHeader, publish btn, search, skeleton, empty state"
```

---

### Task 8: Update ContentDetailPage — SVG actions, comment input

**Files:**
- Modify: `frontend/src/pages/ContentDetailPage.vue`

- [ ] **Step 1: Rewrite ContentDetailPage.vue**

```vue
<template>
  <div class="detail-page" v-if="content">
    <PageHeader :title="content.title" :show-back="true" />
    <div class="author-row">
      <img :src="content.author_avatar || '/default-avatar.png'" class="avatar" @click="$router.push(`/user/${content.user_id}`)" />
      <div class="author-info">
        <div class="name">{{ content.author_nickname }} <span v-if="content.author_role === 'creator'" class="v-badge">V</span></div>
        <div class="time">{{ formatTime(content.created_at) }}</div>
      </div>
      <button class="follow-btn">关注</button>
    </div>
    <div class="cover-image" v-if="content.cover_image">
      <img :src="content.cover_image" :alt="content.title" />
    </div>
    <div class="body" v-html="renderBody(content.body)"></div>
    <video v-if="content.type === 'video' && content.video_url" :src="content.video_url" controls class="video-player"></video>
    <div class="tags" v-if="content.tags">
      <span v-for="t in content.tags" :key="t.id" class="tag">{{ t.name }}</span>
    </div>
    <div class="actions">
      <button @click="handleLike" :class="{ active: content.is_liked }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" :fill="content.is_liked ? 'var(--primary)' : 'none'" stroke="currentColor" stroke-width="1.8"/></svg>
        {{ content.like_count }}
      </button>
      <button @click="handleBookmark" :class="{ active: content.is_bookmarked }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 3h14a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" :fill="content.is_bookmarked ? 'var(--warning)' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
        {{ content.bookmark_count }}
      </button>
      <button @click="scrollToComment">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
        {{ content.comment_count }}
      </button>
      <button @click="handleShare">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        分享
      </button>
    </div>
    <CommentList :comments="comments" :total="content.comment_count" />
    <div class="comment-input-bar">
      <input v-model="commentText" placeholder="写评论..." @keyup.enter="handleComment" />
      <button @click="handleComment" :disabled="!commentText.trim()">发送</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getContent, getComments, toggleLike, toggleBookmark, addComment } from '../api/contents.js';
import CommentList from '../components/CommentList.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const content = ref(null);
const comments = ref([]);
const commentText = ref('');

onMounted(async () => {
  const res = await getContent(route.params.id);
  content.value = res.data.content;
  const cRes = await getComments(route.params.id);
  comments.value = cRes.data.comments;
});

function renderBody(body) {
  if (typeof body === 'string') body = JSON.parse(body);
  if (body.html) return body.html;
  if (body.text) return body.text.replace(/\n/g, '<br>');
  return '';
}

async function handleLike() {
  const res = await toggleLike(content.value.id);
  content.value.is_liked = res.data.liked;
  content.value.like_count += res.data.liked ? 1 : -1;
}

async function handleBookmark() {
  const res = await toggleBookmark(content.value.id);
  content.value.is_bookmarked = res.data.bookmarked;
  content.value.bookmark_count += res.data.bookmarked ? 1 : -1;
}

async function handleComment() {
  if (!commentText.value.trim()) return;
  await addComment(content.value.id, commentText.value);
  commentText.value = '';
  const cRes = await getComments(content.value.id);
  comments.value = cRes.data.comments;
  content.value.comment_count++;
}

function scrollToComment() { document.querySelector('.comment-list')?.scrollIntoView({ behavior: 'smooth' }); }
function handleShare() { navigator.share?.({ title: content.value.title, url: window.location.href }); }

function formatTime(t) {
  const d = new Date(t + 'Z');
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.detail-page { background: var(--bg); min-height: 100vh; padding-bottom: 60px; }

.author-row { display: flex; align-items: center; gap: 10px; padding: var(--space-lg); background: var(--surface); margin-bottom: 1px; }
.avatar { width: 42px; height: 42px; border-radius: 50%; background: var(--surface-hover); cursor: pointer; object-fit: cover; }
.author-info { flex: 1; overflow: hidden; }
.name { font-size: var(--text-base); font-weight: 600; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 1px 5px; border-radius: 4px; vertical-align: middle; }
.time { font-size: var(--text-xs); color: var(--text-muted); }
.follow-btn { padding: 4px 14px; background: var(--primary); color: #fff; border: none; border-radius: 14px; font-size: var(--text-xs); cursor: pointer; }

.cover-image { background: var(--surface); }
.cover-image img { width: 100%; max-height: 400px; object-fit: cover; display: block; }

.body { padding: var(--space-lg); font-size: var(--text-base); line-height: var(--lh-relaxed); color: var(--text-secondary); background: var(--surface); margin-bottom: 1px; }
.body :deep(h3), .body :deep(h4) { color: var(--text); margin: var(--space-lg) 0 var(--space-sm); }
.body :deep(p) { margin: var(--space-sm) 0; }
.body :deep(ul) { padding-left: 20px; }

.video-player { width: 100%; max-height: 400px; }

.tags { padding: var(--space-md) var(--space-lg); display: flex; gap: var(--space-sm); flex-wrap: wrap; background: var(--surface); }
.tag { padding: 4px 12px; background: var(--accent-light); border: 1px solid var(--border-glow); border-radius: 16px; font-size: var(--text-xs); color: var(--primary-light); }

.actions { display: flex; justify-content: space-around; padding: var(--space-md) var(--space-lg); background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.actions button { display: flex; align-items: center; gap: 4px; background: none; border: none; font-size: var(--text-sm); cursor: pointer; padding: var(--space-sm); color: var(--text-muted); transition: color 0.2s; }
.actions button.active { color: var(--primary); }

.comment-input-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; gap: var(--space-sm); padding: var(--space-sm) var(--space-lg); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-sm) + env(safe-area-inset-bottom)); }
.comment-input-bar input { flex: 1; padding: 10px var(--space-md); border: 1px solid var(--border); border-radius: var(--radius); font-size: var(--text-sm); outline: none; background: var(--bg); }
.comment-input-bar input:focus { border-color: var(--primary); }
.comment-input-bar button { padding: 10px var(--space-lg); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-sm); cursor: pointer; }
.comment-input-bar button:disabled { opacity: 0.4; }

@media (min-width: 768px) {
  .comment-input-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/ContentDetailPage.vue
git commit -m "refactor: ContentDetailPage with SVG actions, comment input, PageHeader"
```

---

### Task 9: Update SearchPage with ListCard and EmptyState

**Files:**
- Modify: `frontend/src/pages/SearchPage.vue`

- [ ] **Step 1: Rewrite SearchPage.vue**

```vue
<template>
  <div class="search-page">
    <PageHeader :show-back="true">
      <input v-model="query" @keyup.enter="search" placeholder="搜索内容..." autofocus class="search-input" />
      <template #actions>
        <button class="search-btn" @click="search">搜索</button>
      </template>
    </PageHeader>
    <LoadingSkeleton v-if="loading" mode="list" :count="5" />
    <template v-else>
      <ListCard v-for="item in results" :key="item.id" :item="item" />
      <EmptyState v-if="searched && !results.length" icon="search" message="未找到相关内容" />
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { searchContents } from '../api/contents.js';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const query = ref('');
const results = ref([]);
const searched = ref(false);
const loading = ref(false);

async function search() {
  if (!query.value.trim()) return;
  loading.value = true;
  const res = await searchContents(query.value);
  results.value = res.data.contents;
  searched.value = true;
  loading.value = false;
}
</script>

<style scoped>
.search-input { flex: 1; padding: 10px var(--space-md); border: 1px solid var(--border); border-radius: var(--radius); font-size: var(--text-base); outline: none; background: var(--bg); color: var(--text); }
.search-input:focus { border-color: var(--primary); }
.search-input::placeholder { color: var(--text-dim); }
.search-btn { background: none; border: none; color: var(--primary-light); font-size: var(--text-base); cursor: pointer; white-space: nowrap; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/SearchPage.vue
git commit -m "refactor: SearchPage with ListCard, LoadingSkeleton, EmptyState, PageHeader"
```

---

### Task 10: Update ProfilePage with stats, tabs, order entry

**Files:**
- Modify: `frontend/src/pages/ProfilePage.vue`

- [ ] **Step 1: Rewrite ProfilePage.vue**

```vue
<template>
  <div class="profile-page">
    <PageHeader title="我的" :show-logo="true" />
    <div class="profile-card" v-if="user">
      <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
      <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
      <div class="bio">{{ user.bio || '这个人很懒，什么都没写' }}</div>
      <button v-if="user.role === 'user'" @click="applyCreator" class="apply-btn">申请认证创作者</button>
    </div>
    <div class="stats-row" v-if="user">
      <div class="stat"><strong>{{ user.content_count || 0 }}</strong><span>内容</span></div>
      <div class="stat" @click="$router.push('/orders')"><strong>{{ orderCount }}</strong><span>订单</span></div>
      <div class="stat"><strong>{{ user.follower_count || 0 }}</strong><span>粉丝</span></div>
    </div>
    <div class="tabs">
      <button :class="{ active: tab === 'contents' }" @click="tab = 'contents'">我的发布</button>
      <button :class="{ active: tab === 'bookmarks' }" @click="tab = 'bookmarks'">我的收藏</button>
    </div>
    <LoadingSkeleton v-if="tabLoading" mode="list" :count="3" />
    <template v-else>
      <ListCard v-for="item in list" :key="item.id" :item="item" />
      <EmptyState v-if="!list.length" :icon="tab === 'contents' ? 'content' : 'bookmark'" :message="tab === 'contents' ? '还没有发布内容' : '还没有收藏内容'" />
    </template>
    <button class="logout" @click="handleLogout">退出登录</button>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { getUserProfile, getUserContents, getUserBookmarks } from '../api/users.js';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import client from '../api/client.js';

const router = useRouter();
const authStore = useAuthStore();
const user = ref(null);
const tab = ref('contents');
const list = ref([]);
const tabLoading = ref(false);
const orderCount = ref(0);

onMounted(async () => {
  await authStore.fetchUser();
  user.value = authStore.user;
  loadTab();
});

async function loadTab() {
  tabLoading.value = true;
  const res = tab.value === 'contents' ? await getUserContents() : await getUserBookmarks();
  list.value = res.data.contents || res.data.bookmarks || [];
  tabLoading.value = false;
}

watch(tab, loadTab);

async function applyCreator() {
  await client.post('/users/me/apply-creator');
  await authStore.fetchUser();
  user.value = authStore.user;
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.profile-card { background: var(--surface); padding: var(--space-xl); text-align: center; }
.avatar { width: 64px; height: 64px; border-radius: 50%; margin-bottom: var(--space-sm); object-fit: cover; background: var(--surface-hover); }
.name { font-size: var(--text-lg); font-weight: 600; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; vertical-align: middle; }
.bio { color: var(--text-muted); font-size: var(--text-sm); margin: var(--space-sm) 0; }
.apply-btn { padding: 6px var(--space-lg); background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; border: none; border-radius: 16px; font-size: var(--text-sm); cursor: pointer; }

.stats-row { display: flex; background: var(--surface); border-top: 1px solid var(--border); }
.stat { flex: 1; text-align: center; padding: var(--space-md); cursor: pointer; }
.stat strong { display: block; font-size: var(--text-lg); color: var(--text); }
.stat span { font-size: var(--text-xs); color: var(--text-muted); }

.tabs { display: flex; background: var(--surface); margin-top: var(--space-sm); }
.tabs button { flex: 1; padding: var(--space-md); border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); }
.tabs button.active { border-bottom-color: var(--primary); color: var(--primary); font-weight: 500; }

.logout { display: block; width: 90%; margin: var(--space-xl) auto; padding: var(--space-md); background: none; border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-muted); font-size: var(--text-base); cursor: pointer; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/ProfilePage.vue
git commit -m "refactor: ProfilePage with stats, order entry, ListCard, EmptyState"
```

---

### Task 11: Update NotificationPage and PublishPage

**Files:**
- Modify: `frontend/src/pages/NotificationPage.vue`
- Modify: `frontend/src/pages/PublishPage.vue`

- [ ] **Step 1: Rewrite NotificationPage.vue**

```vue
<template>
  <div class="notification-page">
    <PageHeader title="消息" :show-logo="true" />
    <div v-for="n in notifications" :key="n.id" class="notif-item" :class="{ unread: !n.is_read }">
      <span class="notif-icon" v-html="notifIcon(n.type)"></span>
      <div class="notif-body">
        <div class="notif-text">{{ notifText(n) }}</div>
        <div class="notif-time">{{ formatTime(n.created_at) }}</div>
      </div>
    </div>
    <EmptyState v-if="!notifications.length" icon="bell" message="暂无消息" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getNotifications, readAllNotifications } from '../api/users.js';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const notifications = ref([]);

onMounted(async () => {
  const res = await getNotifications();
  notifications.value = res.data.notifications;
  await readAllNotifications();
});

function notifIcon(type) {
  const icons = {
    like: '<svg width="18" height="18" viewBox="0 0 24 24" fill="var(--primary)"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z"/></svg>',
    comment: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="var(--primary)" stroke-width="1.8"/></svg>',
    review_approved: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="var(--success)" stroke-width="1.8" stroke-linecap="round"/><polyline points="22 4 12 14.01 9 11.01" stroke="var(--success)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    review_rejected: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="var(--error)" stroke-width="1.8"/><path d="M15 9l-6 6M9 9l6 6" stroke="var(--error)" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  return icons[type] || icons.comment;
}

function notifText(n) {
  const map = {
    like: `${n.from_nickname || '有人'} 赞了你的内容`,
    comment: `${n.from_nickname || '有人'} 评论了你的内容`,
    review_approved: '你的内容审核通过',
    review_rejected: '你的内容审核未通过',
  };
  return map[n.type] || '你有一条新通知';
}

function formatTime(t) { return new Date(t + 'Z').toLocaleString(); }
</script>

<style scoped>
.notif-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) var(--space-lg); background: var(--surface); border-bottom: 1px solid var(--border); }
.notif-item.unread { border-left: 3px solid var(--primary); background: var(--accent-light); }
.notif-icon { display: flex; flex-shrink: 0; }
.notif-body { flex: 1; }
.notif-text { font-size: var(--text-sm); color: var(--text); }
.notif-time { font-size: var(--text-xs); color: var(--text-dim); margin-top: 2px; }
</style>
```

- [ ] **Step 2: Update PublishPage.vue**

Replace `<header class="page-header">` section with `<PageHeader title="发布内容" :show-back="true" />` and import PageHeader.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/NotificationPage.vue frontend/src/pages/PublishPage.vue
git commit -m "refactor: NotificationPage with SVG icons, PublishPage with PageHeader"
```

---

### Task 12: Delete DiscoverPage, update UserPage

**Files:**
- Delete: `frontend/src/pages/DiscoverPage.vue`
- Modify: `frontend/src/pages/UserPage.vue`

- [ ] **Step 1: Rewrite UserPage.vue**

```vue
<template>
  <div class="user-page" v-if="user">
    <PageHeader :title="user.nickname" :show-back="true" />
    <div class="profile-card">
      <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
      <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
      <div class="bio">{{ user.bio }}</div>
      <div class="stats">{{ user.content_count || 0 }} 条内容</div>
      <button class="follow-btn">关注</button>
    </div>
    <LoadingSkeleton v-if="loading" mode="list" :count="3" />
    <template v-else>
      <ListCard v-for="item in contents" :key="item.id" :item="item" />
      <EmptyState v-if="!contents.length" icon="content" message="该用户还没有发布内容" />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getUserPage } from '../api/users.js';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const user = ref(null);
const contents = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await getUserPage(route.params.id);
  user.value = res.data.user;
  contents.value = res.data.contents;
  loading.value = false;
});
</script>

<style scoped>
.profile-card { background: var(--surface); padding: var(--space-xl); text-align: center; }
.avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; background: var(--surface-hover); }
.name { font-size: var(--text-lg); font-weight: 600; margin: var(--space-sm) 0; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; }
.bio { color: var(--text-muted); font-size: var(--text-sm); }
.stats { color: var(--text-secondary); font-size: var(--text-sm); margin-top: var(--space-sm); }
.follow-btn { margin-top: var(--space-md); padding: 6px 24px; background: var(--primary); color: #fff; border: none; border-radius: 16px; font-size: var(--text-sm); cursor: pointer; }
</style>
```

- [ ] **Step 2: Delete DiscoverPage**

```bash
rm frontend/src/pages/DiscoverPage.vue
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/UserPage.vue && git rm frontend/src/pages/DiscoverPage.vue
git commit -m "refactor: UserPage with ListCard/EmptyState, remove DiscoverPage"
```

---

## Phase 3: Course Module

### Task 13: Create CourseCard component

**Files:**
- Create: `frontend/src/components/CourseCard.vue`

- [ ] **Step 1: Write CourseCard.vue**

```vue
<template>
  <div class="course-card" @click="$router.push(`/courses/${course.id}`)">
    <div class="cover">
      <img :src="course.cover_image" :alt="course.title" loading="lazy" />
      <span class="badge" :class="course.is_free ? 'free' : 'paid'">{{ course.is_free ? '免费' : price }}</span>
    </div>
    <div class="info">
      <h3>{{ course.title }}</h3>
      <div class="meta">
        <span class="author">{{ course.author_nickname }}</span>
        <span class="count">{{ course.enroll_count || 0 }}人学习</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ course: { type: Object, required: true } });
const price = computed(() => props.course.price ? `¥${props.course.price}` : '¥99');
</script>

<style scoped>
.course-card { background: var(--surface); border-radius: var(--radius); overflow: hidden; cursor: pointer; transition: transform 0.15s; box-shadow: var(--shadow); }
.course-card:active { transform: scale(0.97); }
.cover { position: relative; width: 100%; padding-top: 56.25%; background: var(--surface-hover); }
.cover img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.badge { position: absolute; top: 8px; right: 8px; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; color: #fff; }
.badge.free { background: var(--free-badge); }
.badge.paid { background: var(--price-color); }
.info { padding: 10px 12px 12px; }
.info h3 { font-size: var(--text-sm); font-weight: 500; margin-bottom: 6px; color: var(--text); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: var(--lh-tight); }
.meta { display: flex; justify-content: space-between; font-size: var(--text-xs); color: var(--text-muted); }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/CourseCard.vue
git commit -m "feat: add CourseCard component"
```

---

### Task 14: Create CourseListPage and CourseDetailPage

**Files:**
- Create: `frontend/src/pages/CourseListPage.vue`
- Create: `frontend/src/pages/CourseDetailPage.vue`

- [ ] **Step 1: Write CourseListPage.vue**

```vue
<template>
  <div class="course-list-page">
    <PageHeader title="课程" :show-logo="true">
      <template #actions>
        <button class="filter-btn" @click="freeOnly = !freeOnly">{{ freeOnly ? '全部' : '免费' }}</button>
      </template>
    </PageHeader>
    <div class="tabs">
      <button v-for="t in ['全部', '入门', '进阶', '实战']" :key="t" :class="{ active: category === t }" @click="category = t">{{ t }}</button>
    </div>
    <LoadingSkeleton v-if="loading" mode="card" :count="4" />
    <div v-else class="course-grid">
      <CourseCard v-for="c in courses" :key="c.id" :course="c" />
    </div>
    <EmptyState v-if="!loading && !courses.length" icon="content" message="暂无课程" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getCourses } from '../api/courses.js';
import CourseCard from '../components/CourseCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const courses = ref([]);
const loading = ref(true);
const category = ref('全部');
const freeOnly = ref(false);

onMounted(async () => {
  const res = await getCourses({ category: category.value, free: freeOnly.value });
  courses.value = res.data.courses;
  loading.value = false;
});
</script>

<style scoped>
.filter-btn { background: none; border: 1px solid var(--border); padding: 4px 12px; border-radius: 14px; font-size: var(--text-xs); cursor: pointer; color: var(--primary); }
.tabs { display: flex; gap: 0; padding: 0 var(--page-padding); background: var(--surface); }
.tabs button { flex: 1; padding: var(--space-md); border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); }
.tabs button.active { border-bottom-color: var(--primary); color: var(--primary); }
.course-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
</style>
```

- [ ] **Step 2: Write CourseDetailPage.vue**

```vue
<template>
  <div class="course-detail" v-if="course">
    <PageHeader :title="course.title" :show-back="true" />
    <div class="video-area">
      <video v-if="course.preview_url" :src="course.preview_url" controls class="video-player"></video>
      <div v-else class="video-placeholder">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none"><polygon points="8,5 19,12 8,19" stroke="var(--text-dim)" stroke-width="2"/></svg>
      </div>
    </div>
    <div class="course-info">
      <h2>{{ course.title }}</h2>
      <div class="meta">
        <span class="badge" :class="course.is_free ? 'free' : 'paid'">{{ course.is_free ? '免费' : '¥' + course.price }}</span>
        <span>{{ course.enroll_count || 0 }}人学习</span>
      </div>
      <p class="desc">{{ course.description }}</p>
    </div>
    <div class="chapters" v-if="course.chapters">
      <h3>课程目录</h3>
      <div v-for="(ch, i) in course.chapters" :key="i" class="chapter-item">
        <span class="ch-index">{{ i + 1 }}</span>
        <span class="ch-title">{{ ch.title }}</span>
        <span class="ch-duration">{{ ch.duration || '' }}</span>
      </div>
    </div>
    <div class="enroll-bar">
      <button class="enroll-btn" @click="handleEnroll">{{ course.is_free ? '开始学习' : '立即购买 ¥' + course.price }}</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getCourse, enrollCourse } from '../api/courses.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const router = useRouter();
const course = ref(null);

onMounted(async () => {
  const res = await getCourse(route.params.id);
  course.value = res.data.course;
});

async function handleEnroll() {
  await enrollCourse(course.value.id);
  router.push('/');
}
</script>

<style scoped>
.video-area { background: #000; }
.video-player { width: 100%; max-height: 300px; display: block; }
.video-placeholder { height: 200px; display: flex; align-items: center; justify-content: center; background: var(--surface-hover); }

.course-info { padding: var(--space-lg); background: var(--surface); }
.course-info h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); margin-bottom: var(--space-sm); }
.meta { display: flex; align-items: center; gap: var(--space-md); font-size: var(--text-sm); color: var(--text-muted); margin-bottom: var(--space-md); }
.badge { padding: 2px 10px; border-radius: 4px; font-size: var(--text-xs); font-weight: 600; color: #fff; }
.badge.free { background: var(--free-badge); }
.badge.paid { background: var(--price-color); }
.desc { font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--lh-normal); }

.chapters { padding: var(--space-lg); background: var(--surface); margin-top: var(--space-sm); }
.chapters h3 { font-size: var(--text-base); margin-bottom: var(--space-md); color: var(--text); }
.chapter-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) 0; border-bottom: 1px solid var(--border); font-size: var(--text-sm); }
.ch-index { width: 24px; height: 24px; border-radius: 50%; background: var(--accent-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: var(--text-xs); font-weight: 600; flex-shrink: 0; }
.ch-title { flex: 1; color: var(--text); }
.ch-duration { color: var(--text-dim); font-size: var(--text-xs); }

.enroll-bar { position: fixed; bottom: 0; left: 0; right: 0; padding: var(--space-sm) var(--space-lg); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-sm) + env(safe-area-inset-bottom)); }
.enroll-btn { width: 100%; padding: var(--space-md); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .enroll-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/CourseListPage.vue frontend/src/pages/CourseDetailPage.vue
git commit -m "feat: add CourseListPage and CourseDetailPage"
```

---

## Phase 4: Shop Module

### Task 15: Create ProductCard component

**Files:**
- Create: `frontend/src/components/ProductCard.vue`

- [ ] **Step 1: Write ProductCard.vue**

```vue
<template>
  <div class="product-card" @click="$router.push(`/shop/${product.id}`)">
    <div class="image"><img :src="product.image" :alt="product.title" loading="lazy" /></div>
    <div class="info">
      <h3>{{ product.title }}</h3>
      <div class="bottom">
        <span class="price">¥{{ product.price }}</span>
        <button class="cart-btn" @click.stop="$emit('add-cart', product.id)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 6h18" stroke="#fff" stroke-width="1.8"/></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ product: { type: Object, required: true } });
defineEmits(['add-cart']);
</script>

<style scoped>
.product-card { background: var(--surface); border-radius: var(--radius); overflow: hidden; cursor: pointer; box-shadow: var(--shadow); }
.image { width: 100%; padding-top: 100%; position: relative; background: var(--surface-hover); }
.image img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.info { padding: 10px 12px 12px; }
.info h3 { font-size: var(--text-sm); font-weight: 500; color: var(--text); line-height: var(--lh-tight); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: var(--space-sm); }
.bottom { display: flex; align-items: center; justify-content: space-between; }
.price { font-size: var(--text-base); font-weight: 700; color: var(--price-color); }
.cart-btn { width: 28px; height: 28px; border-radius: 50%; background: var(--primary); border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/ProductCard.vue
git commit -m "feat: add ProductCard component"
```

---

### Task 16: Create ShopPage, ProductDetailPage, CartPage

**Files:**
- Create: `frontend/src/pages/ShopPage.vue`
- Create: `frontend/src/pages/ProductDetailPage.vue`
- Create: `frontend/src/pages/CartPage.vue`

- [ ] **Step 1: Write ShopPage.vue**

```vue
<template>
  <div class="shop-page">
    <PageHeader title="商城" :show-logo="true">
      <template #actions>
        <button class="cart-icon" @click="$router.push('/cart')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="var(--text)" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </template>
    </PageHeader>
    <LoadingSkeleton v-if="loading" mode="card" :count="6" />
    <div v-else class="product-grid">
      <ProductCard v-for="p in products" :key="p.id" :product="p" @add-cart="handleAddCart" />
    </div>
    <EmptyState v-if="!loading && !products.length" icon="content" message="暂无商品" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getProducts, addToCart } from '../api/shop.js';
import ProductCard from '../components/ProductCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const products = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await getProducts();
  products.value = res.data.products;
  loading.value = false;
});

async function handleAddCart(productId) {
  await addToCart(productId);
  alert('已加入购物车');
}
</script>

<style scoped>
.cart-icon { background: none; border: none; cursor: pointer; padding: 4px; display: flex; }
.product-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
</style>
```

- [ ] **Step 2: Write ProductDetailPage.vue**

```vue
<template>
  <div class="product-detail" v-if="product">
    <PageHeader :title="product.title" :show-back="true" />
    <div class="images">
      <img :src="product.image" :alt="product.title" />
    </div>
    <div class="info">
      <div class="price-row">
        <span class="price">¥{{ product.price }}</span>
        <span v-if="product.original_price" class="original-price">¥{{ product.original_price }}</span>
      </div>
      <h2>{{ product.title }}</h2>
      <p class="desc">{{ product.description }}</p>
    </div>
    <div class="buy-bar">
      <button class="add-cart" @click="handleAddCart">加入购物车</button>
      <button class="buy-now" @click="handleBuy">立即购买</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getProduct, addToCart, checkout } from '../api/shop.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const router = useRouter();
const product = ref(null);

onMounted(async () => {
  const res = await getProduct(route.params.id);
  product.value = res.data.product;
});

async function handleAddCart() {
  await addToCart(product.value.id);
  alert('已加入购物车');
}

async function handleBuy() {
  await addToCart(product.value.id);
  const order = await checkout();
  router.push(`/orders/${order.data.order_id}`);
}
</script>

<style scoped>
.images { background: var(--surface); }
.images img { width: 100%; max-height: 400px; object-fit: contain; display: block; }
.info { padding: var(--space-lg); background: var(--surface); }
.price-row { margin-bottom: var(--space-sm); }
.price { font-size: 22px; font-weight: 700; color: var(--price-color); }
.original-price { font-size: var(--text-sm); color: var(--text-dim); text-decoration: line-through; margin-left: var(--space-sm); }
.info h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); margin-bottom: var(--space-md); }
.desc { font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--lh-normal); }
.buy-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; gap: 0; background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: env(safe-area-inset-bottom); }
.add-cart { flex: 1; padding: var(--space-md); background: var(--warning); color: #fff; border: none; font-size: var(--text-base); font-weight: 600; cursor: pointer; }
.buy-now { flex: 1; padding: var(--space-md); background: var(--primary); color: #fff; border: none; font-size: var(--text-base); font-weight: 600; cursor: pointer; }
@media (min-width: 768px) {
  .buy-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
```

- [ ] **Step 3: Write CartPage.vue**

```vue
<template>
  <div class="cart-page">
    <PageHeader title="购物车" :show-back="true" />
    <div v-if="items.length" class="cart-list">
      <div v-for="item in items" :key="item.id" class="cart-item">
        <img :src="item.image" class="item-img" />
        <div class="item-info">
          <h3>{{ item.title }}</h3>
          <span class="item-price">¥{{ item.price }}</span>
        </div>
        <div class="qty-control">
          <button @click="changeQty(item.id, item.quantity - 1)">-</button>
          <span>{{ item.quantity }}</span>
          <button @click="changeQty(item.id, item.quantity + 1)">+</button>
        </div>
      </div>
    </div>
    <EmptyState v-else icon="bookmark" message="购物车是空的" action="去逛逛" @action-click="$router.push('/shop')" />
    <div class="checkout-bar" v-if="items.length">
      <span class="total">合计: <strong>¥{{ total }}</strong></span>
      <button class="checkout-btn" @click="handleCheckout">结算</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getCart, updateCartItem, removeCartItem, checkout } from '../api/shop.js';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const router = useRouter();
const items = ref([]);

const total = computed(() => items.value.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2));

onMounted(async () => {
  const res = await getCart();
  items.value = res.data.items;
});

async function changeQty(itemId, qty) {
  if (qty <= 0) { await removeCartItem(itemId); }
  else { await updateCartItem(itemId, qty); }
  const res = await getCart();
  items.value = res.data.items;
}

async function handleCheckout() {
  const order = await checkout();
  router.push(`/orders/${order.data.order_id}`);
}
</script>

<style scoped>
.cart-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); }
.item-img { width: 72px; height: 72px; border-radius: var(--radius-sm); object-fit: cover; flex-shrink: 0; }
.item-info { flex: 1; }
.item-info h3 { font-size: var(--text-sm); font-weight: 500; color: var(--text); margin-bottom: 4px; }
.item-price { font-size: var(--text-base); font-weight: 600; color: var(--price-color); }
.qty-control { display: flex; align-items: center; gap: var(--space-sm); }
.qty-control button { width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); cursor: pointer; font-size: var(--text-base); display: flex; align-items: center; justify-content: center; }
.qty-control span { font-size: var(--text-sm); min-width: 20px; text-align: center; }

.checkout-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: space-between; padding: var(--space-md) var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-md) + env(safe-area-inset-bottom)); }
.total { font-size: var(--text-base); color: var(--text); }
.total strong { color: var(--price-color); font-size: var(--text-lg); }
.checkout-btn { padding: var(--space-md) var(--space-xl); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .checkout-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/ShopPage.vue frontend/src/pages/ProductDetailPage.vue frontend/src/pages/CartPage.vue
git commit -m "feat: add ShopPage, ProductDetailPage, CartPage"
```

---

## Phase 5: Community Module

### Task 17: Create CommunityPage with 3 tabs

**Files:**
- Create: `frontend/src/pages/CommunityPage.vue`

- [ ] **Step 1: Write CommunityPage.vue**

```vue
<template>
  <div class="community-page">
    <PageHeader title="社群" :show-logo="true" />
    <div class="community-tabs">
      <button v-for="t in ['群聊', '导钓', '活动']" :key="t" :class="{ active: tab === t }" @click="tab = t">{{ t }}</button>
    </div>

    <!-- Groups tab -->
    <LoadingSkeleton v-if="tab === '群聊' && loading" mode="list" :count="4" />
    <template v-if="tab === '群聊' && !loading">
      <div v-for="g in groups" :key="g.id" class="list-item">
        <div class="item-avatar">{{ g.name[0] }}</div>
        <div class="item-info">
          <div class="item-title">{{ g.name }}</div>
          <div class="item-meta">{{ g.member_count || 0 }}人</div>
        </div>
      </div>
      <EmptyState v-if="!groups.length" icon="content" message="暂无群聊" />
    </template>

    <!-- Guides tab -->
    <LoadingSkeleton v-if="tab === '导钓' && loading" mode="list" :count="4" />
    <template v-if="tab === '导钓' && !loading">
      <div v-for="g in guides" :key="g.id" class="list-item" @click="$router.push(`/guide/${g.id}`)">
        <img :src="g.avatar || '/default-avatar.png'" class="item-avatar-img" />
        <div class="item-info">
          <div class="item-title">{{ g.nickname }}</div>
          <div class="item-meta">{{ g.region }} · {{ g.rating || '5.0' }}分 · ¥{{ g.price }}/天</div>
        </div>
      </div>
      <EmptyState v-if="!guides.length" icon="search" message="暂无导钓" />
    </template>

    <!-- Events tab -->
    <LoadingSkeleton v-if="tab === '活动' && loading" mode="list" :count="4" />
    <template v-if="tab === '活动' && !loading">
      <div v-for="e in events" :key="e.id" class="list-item" @click="$router.push(`/event/${e.id}`)">
        <div class="item-avatar event-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="var(--primary)" stroke-width="1.8"/><path d="M16 2v4M8 2v4M3 10h18" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round"/></svg>
        </div>
        <div class="item-info">
          <div class="item-title">{{ e.title }}</div>
          <div class="item-meta">{{ e.date }} · {{ e.location }} · {{ e.participant_count || 0 }}人参加</div>
        </div>
      </div>
      <EmptyState v-if="!events.length" icon="search" message="暂无活动" />
    </template>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { getGroups, getGuides, getEvents } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const tab = ref('群聊');
const groups = ref([]);
const guides = ref([]);
const events = ref([]);
const loading = ref(false);

async function loadTab() {
  loading.value = true;
  if (tab.value === '群聊') {
    const res = await getGroups();
    groups.value = res.data.groups;
  } else if (tab.value === '导钓') {
    const res = await getGuides();
    guides.value = res.data.guides;
  } else {
    const res = await getEvents();
    events.value = res.data.events;
  }
  loading.value = false;
}

onMounted(loadTab);
watch(tab, loadTab);
</script>

<style scoped>
.community-tabs { display: flex; background: var(--surface); }
.community-tabs button { flex: 1; padding: var(--space-md); border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); }
.community-tabs button.active { border-bottom-color: var(--primary); color: var(--primary); font-weight: 500; }

.list-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.item-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--accent-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: var(--text-lg); font-weight: 600; flex-shrink: 0; }
.item-avatar-img { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex-shrink: 0; background: var(--surface-hover); }
.event-icon { background: var(--accent-light); }
.item-info { flex: 1; overflow: hidden; }
.item-title { font-size: var(--text-sm); font-weight: 500; color: var(--text); }
.item-meta { font-size: var(--text-xs); color: var(--text-muted); margin-top: 2px; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/CommunityPage.vue
git commit -m "feat: add CommunityPage with groups/guides/events tabs"
```

---

### Task 18: Create GuideDetailPage and EventDetailPage

**Files:**
- Create: `frontend/src/pages/GuideDetailPage.vue`
- Create: `frontend/src/pages/EventDetailPage.vue`

- [ ] **Step 1: Write GuideDetailPage.vue**

```vue
<template>
  <div class="guide-detail" v-if="guide">
    <PageHeader :title="guide.nickname" :show-back="true" />
    <div class="profile-section">
      <img :src="guide.avatar || '/default-avatar.png'" class="avatar" />
      <h2>{{ guide.nickname }} <span v-if="guide.verified" class="v-badge">V</span></h2>
      <div class="rating">{{ guide.rating || '5.0' }}分 · {{ guide.tour_count || 0 }}次导钓</div>
      <div class="region">{{ guide.region }}</div>
      <p class="bio">{{ guide.bio }}</p>
    </div>
    <div class="booking-bar">
      <span class="price">¥{{ guide.price }}/天</span>
      <button class="book-btn" @click="handleBook">预约导钓</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getGuide, bookGuide } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const guide = ref(null);

onMounted(async () => {
  const res = await getGuide(route.params.id);
  guide.value = res.data.guide;
});

async function handleBook() {
  await bookGuide(guide.value.id, {});
  alert('预约成功');
}
</script>

<style scoped>
.profile-section { background: var(--surface); padding: var(--space-xl); text-align: center; }
.avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; margin-bottom: var(--space-md); background: var(--surface-hover); }
h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; vertical-align: middle; }
.rating { color: var(--warning); font-size: var(--text-sm); margin-top: var(--space-xs); }
.region { color: var(--text-muted); font-size: var(--text-sm); }
.bio { color: var(--text-secondary); font-size: var(--text-sm); margin-top: var(--space-md); line-height: var(--lh-normal); }

.booking-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: space-between; padding: var(--space-md) var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-md) + env(safe-area-inset-bottom)); }
.price { font-size: var(--text-lg); font-weight: 700; color: var(--price-color); }
.book-btn { padding: var(--space-md) var(--space-xl); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .booking-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
```

- [ ] **Step 2: Write EventDetailPage.vue**

```vue
<template>
  <div class="event-detail" v-if="event">
    <PageHeader :title="event.title" :show-back="true" />
    <div class="event-info">
      <h2>{{ event.title }}</h2>
      <div class="meta">
        <div class="meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          {{ event.date }}
        </div>
        <div class="meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="11" r="3" stroke="currentColor" stroke-width="1.8"/></svg>
          {{ event.location }}
        </div>
        <div class="meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/></svg>
          {{ event.participant_count || 0 }}人参加
        </div>
      </div>
      <p class="desc">{{ event.description }}</p>
    </div>
    <div class="join-bar">
      <span class="fee" v-if="event.fee">¥{{ event.fee }}</span>
      <button class="join-btn" @click="handleJoin">参加活动</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getEvent, joinEvent } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const event = ref(null);

onMounted(async () => {
  const res = await getEvent(route.params.id);
  event.value = res.data.event;
});

async function handleJoin() {
  await joinEvent(event.value.id);
  alert('报名成功');
}
</script>

<style scoped>
.event-info { padding: var(--space-lg); background: var(--surface); }
.event-info h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); margin-bottom: var(--space-md); }
.meta { display: flex; flex-direction: column; gap: var(--space-sm); margin-bottom: var(--space-lg); }
.meta-item { display: flex; align-items: center; gap: var(--space-sm); font-size: var(--text-sm); color: var(--text-secondary); }
.desc { font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--lh-normal); }

.join-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: flex-end; gap: var(--space-lg); padding: var(--space-md) var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-md) + env(safe-area-inset-bottom)); }
.fee { font-size: var(--text-lg); font-weight: 700; color: var(--price-color); }
.join-btn { padding: var(--space-md) var(--space-xl); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .join-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/GuideDetailPage.vue frontend/src/pages/EventDetailPage.vue
git commit -m "feat: add GuideDetailPage and EventDetailPage"
```

---

## Phase 6: Order Module

### Task 19: Create OrderListPage and OrderDetailPage

**Files:**
- Create: `frontend/src/pages/OrderListPage.vue`
- Create: `frontend/src/pages/OrderDetailPage.vue`

- [ ] **Step 1: Write OrderListPage.vue**

```vue
<template>
  <div class="order-list-page">
    <PageHeader title="我的订单" :show-back="true" />
    <LoadingSkeleton v-if="loading" mode="list" :count="4" />
    <template v-else>
      <div v-for="o in orders" :key="o.id" class="order-item" @click="$router.push(`/orders/${o.id}`)">
        <div class="order-header">
          <span class="order-id">订单号: {{ o.id }}</span>
          <span class="order-status" :class="o.status">{{ statusText(o.status) }}</span>
        </div>
        <div class="order-body">
          <span class="order-title">{{ o.title }}</span>
          <span class="order-price">¥{{ o.amount }}</span>
        </div>
        <div class="order-time">{{ formatTime(o.created_at) }}</div>
      </div>
      <EmptyState v-if="!orders.length" icon="bookmark" message="暂无订单" action="去逛逛" @action-click="$router.push('/shop')" />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getOrders } from '../api/shop.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const orders = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await getOrders();
  orders.value = res.data.orders;
  loading.value = false;
});

function statusText(s) {
  const map = { pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', cancelled: '已取消' };
  return map[s] || s;
}

function formatTime(t) { return new Date(t + 'Z').toLocaleString(); }
</script>

<style scoped>
.order-item { padding: var(--space-md) var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.order-header { display: flex; justify-content: space-between; margin-bottom: var(--space-sm); }
.order-id { font-size: var(--text-xs); color: var(--text-muted); }
.order-status { font-size: var(--text-xs); font-weight: 600; }
.order-status.paid { color: var(--success); }
.order-status.pending { color: var(--warning); }
.order-status.cancelled { color: var(--text-dim); }
.order-body { display: flex; justify-content: space-between; }
.order-title { font-size: var(--text-sm); color: var(--text); }
.order-price { font-size: var(--text-sm); font-weight: 600; color: var(--price-color); }
.order-time { font-size: var(--text-xs); color: var(--text-dim); margin-top: 4px; }
</style>
```

- [ ] **Step 2: Write OrderDetailPage.vue**

```vue
<template>
  <div class="order-detail" v-if="order">
    <PageHeader :title="'订单 ' + order.id" :show-back="true" />
    <div class="status-card">
      <span class="status-badge" :class="order.status">{{ statusText(order.status) }}</span>
      <span class="amount">¥{{ order.amount }}</span>
    </div>
    <div class="detail-section">
      <h3>订单信息</h3>
      <div class="detail-row"><span>订单号</span><span>{{ order.id }}</span></div>
      <div class="detail-row"><span>商品</span><span>{{ order.title }}</span></div>
      <div class="detail-row"><span>创建时间</span><span>{{ formatTime(order.created_at) }}</span></div>
      <div class="detail-row" v-if="order.paid_at"><span>支付时间</span><span>{{ formatTime(order.paid_at) }}</span></div>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getOrder } from '../api/shop.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const order = ref(null);

onMounted(async () => {
  const res = await getOrder(route.params.id);
  order.value = res.data.order;
});

function statusText(s) {
  const map = { pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', cancelled: '已取消' };
  return map[s] || s;
}

function formatTime(t) { return new Date(t + 'Z').toLocaleString(); }
</script>

<style scoped>
.status-card { display: flex; justify-content: space-between; align-items: center; padding: var(--space-lg) var(--page-padding); background: var(--surface); margin-bottom: var(--space-sm); }
.status-badge { font-size: var(--text-base); font-weight: 600; }
.status-badge.paid { color: var(--success); }
.status-badge.pending { color: var(--warning); }
.amount { font-size: var(--text-xl); font-weight: 700; color: var(--price-color); }

.detail-section { background: var(--surface); padding: var(--space-lg) var(--page-padding); }
.detail-section h3 { font-size: var(--text-base); margin-bottom: var(--space-md); color: var(--text); }
.detail-row { display: flex; justify-content: space-between; padding: var(--space-sm) 0; font-size: var(--text-sm); border-bottom: 1px solid var(--border); }
.detail-row span:first-child { color: var(--text-muted); }
.detail-row span:last-child { color: var(--text); }
</style>
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/OrderListPage.vue frontend/src/pages/OrderDetailPage.vue
git commit -m "feat: add OrderListPage and OrderDetailPage"
```

---

## Phase 7: Final Integration

### Task 20: Update ListCard to support flexible routes

**Files:**
- Modify: `frontend/src/components/ListCard.vue`

- [ ] **Step 1: Add `to` prop to ListCard**

The current ListCard hardcodes `/content/${item.id}`. Add a `to` prop so it can link to different routes:

```vue
<template>
  <div class="list-card" @click="$router.push(to || `/content/${item.id}`)">
```

Add to defineProps:
```js
defineProps({
  item: { type: Object, required: true },
  to: { type: String, default: '' },
});
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/ListCard.vue
git commit -m "feat: add flexible route prop to ListCard"
```

---

### Task 21: Update LoadingSkeleton for additional modes

**Files:**
- Modify: `frontend/src/components/LoadingSkeleton.vue`

- [ ] **Step 1: Add 'detail' mode to LoadingSkeleton**

Add a third conditional block between the list and the closing `</template>`, for a detail-page skeleton. Also update the validator to accept 'detail'.

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/LoadingSkeleton.vue
git commit -m "feat: add detail mode to LoadingSkeleton"
```

---

### Task 22: Final verification and push

- [ ] **Step 1: Start dev server and verify**

```bash
cd frontend && npm run dev
```

Check in browser:
- Mobile layout: TabBar shows 5 tabs (首页/课程/商城/社群/我的)
- PC layout (resize above 768px): Sidebar shows with all module links
- All routes load without errors
- Existing pages (Home, ContentDetail, Login, Profile) work

- [ ] **Step 2: Commit and push all changes**

```bash
git add -A
git commit -m "feat: complete 6-module product UI with PC/mobile responsive layout"
git push origin worktree-feat-user-content-feed
```
