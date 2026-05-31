# Mobile-First UI Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify all 9 frontend pages with shared components, design tokens, loading skeletons, empty states, and consistent visual polish.

**Architecture:** Build 4 shared components (PageHeader, LoadingSkeleton, EmptyState, ListCard), add spacing/typography tokens to theme.css, then update each page to use the shared system. No new dependencies — pure CSS + Vue.

**Tech Stack:** Vue 3 Composition API, CSS custom properties, Vite

---

## File Structure

| File | Action | Responsibility |
|------|--------|---------------|
| `src/theme.css` | Modify | Add spacing + typography tokens |
| `src/components/PageHeader.vue` | **Create** | Unified page header with dark/light variants |
| `src/components/LoadingSkeleton.vue` | **Create** | Shimmer skeleton for card and list modes |
| `src/components/EmptyState.vue` | **Create** | Empty content message with icon + action |
| `src/components/ListCard.vue` | **Create** | Horizontal card for full-width list contexts |
| `src/components/FeedCard.vue` | Modify | Token migration only |
| `src/components/TabBar.vue` | Modify | Token migration only |
| `src/pages/HomePage.vue` | Modify | Use PageHeader, LoadingSkeleton, EmptyState, tokens |
| `src/pages/ContentDetailPage.vue` | Modify | Use PageHeader, SVG action icons, fixed comment input |
| `src/pages/DiscoverPage.vue` | Modify | Full content layout, PageHeader, LoadingSkeleton |
| `src/pages/SearchPage.vue` | Modify | Use PageHeader, ListCard, search history, empty state |
| `src/pages/ProfilePage.vue` | Modify | Use PageHeader, stats row, ListCard, styled logout |
| `src/pages/UserPage.vue` | Modify | Use PageHeader, ListCard, follow button |
| `src/pages/NotificationPage.vue` | Modify | Use PageHeader, type icons, EmptyState |
| `src/pages/PublishPage.vue` | Modify | Use PageHeader |
| `src/App.vue` | Modify | Add page transition CSS |
| `src/composables/useInfiniteScroll.js` | No changes needed | Already has `refresh()` method |

---

### Task 1: Add Design Tokens to theme.css

**Files:**
- Modify: `src/theme.css`

- [ ] **Step 1: Add spacing and typography tokens**

Append after the `--shadow-glow` line (line 48), before the `/* Typography */` comment:

```css
  /* Spacing scale */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 24px;
  --space-2xl: 32px;

  /* Page layout */
  --page-padding: var(--space-lg);
  --section-gap: var(--space-md);
  --card-padding: var(--space-md);
  --card-radius: var(--radius);
```

Replace the existing `/* Typography */` section with:

```css
  /* Typography */
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans SC", "PingFang SC", "Helvetica Neue", sans-serif;

  /* Font size scale */
  --text-xs: 11px;
  --text-sm: 13px;
  --text-base: 15px;
  --text-lg: 17px;
  --text-xl: 20px;

  /* Line heights */
  --lh-tight: 1.3;
  --lh-normal: 1.5;
  --lh-relaxed: 1.8;
```

- [ ] **Step 2: Commit**

```bash
git add src/theme.css
git commit -m "feat: add spacing and typography design tokens to theme.css"
```

---

### Task 2: Create PageHeader.vue

**Files:**
- Create: `src/components/PageHeader.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <header class="page-header" :class="[variant, { transparent }]">
    <div class="header-left">
      <button v-if="showBack" class="back-btn" @click="$router.back()">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <img v-if="showLogo && !showBack" src="/logo.png" alt="" class="header-logo" />
    </div>
    <div class="header-center">
      <h1 v-if="title" class="header-title">{{ title }}</h1>
      <slot></slot>
    </div>
    <div class="header-right">
      <slot name="actions"></slot>
    </div>
  </header>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'light', validator: v => ['dark', 'light'].includes(v) },
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: false },
  showLogo: { type: Boolean, default: false },
  transparent: { type: Boolean, default: false },
});
</script>

<style scoped>
.page-header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 var(--space-lg);
}

.page-header.light {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.page-header.dark {
  background: var(--header-bg);
}

.page-header.transparent {
  background: transparent;
  border-bottom: none;
}

.header-left {
  display: flex;
  align-items: center;
  min-width: 32px;
  flex-shrink: 0;
}

.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
}

.dark .back-btn {
  color: rgba(255,255,255,0.8);
}

.header-logo {
  width: 28px;
  height: 28px;
  object-fit: contain;
  border-radius: 6px;
}

.dark .header-logo {
  filter: drop-shadow(0 0 4px var(--primary-glow));
}

.header-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  gap: var(--space-sm);
}

.header-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dark .header-title {
  color: var(--header-text);
}

.header-right {
  display: flex;
  align-items: center;
  min-width: 32px;
  flex-shrink: 0;
  justify-content: flex-end;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/PageHeader.vue
git commit -m "feat: add PageHeader shared component"
```

---

### Task 3: Create LoadingSkeleton.vue

**Files:**
- Create: `src/components/LoadingSkeleton.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <div class="skeleton-grid" v-if="mode === 'card'">
    <div v-for="i in count" :key="i" class="skeleton-card">
      <div class="skeleton-cover"></div>
      <div class="skeleton-title"></div>
      <div class="skeleton-meta"></div>
    </div>
  </div>
  <div v-else class="skeleton-list">
    <div v-for="i in count" :key="i" class="skeleton-item">
      <div class="skeleton-thumb"></div>
      <div class="skeleton-lines">
        <div class="skeleton-line long"></div>
        <div class="skeleton-line short"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  mode: { type: String, default: 'card', validator: v => ['card', 'list'].includes(v) },
  count: { type: Number, default: 4 },
});
</script>

<style scoped>
.skeleton-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

.skeleton-card {
  background: var(--surface);
  border-radius: var(--card-radius);
  overflow: hidden;
}

.skeleton-cover {
  width: 100%;
  padding-top: 133%;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-title {
  height: 14px;
  margin: var(--space-sm) var(--space-sm) 6px;
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-meta {
  height: 10px;
  margin: 0 var(--space-sm) var(--space-sm);
  width: 60%;
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-list {
  display: flex;
  flex-direction: column;
}

.skeleton-item {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.skeleton-thumb {
  width: 120px;
  height: 90px;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.skeleton-line {
  height: 12px;
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-line.long { width: 80%; }
.skeleton-line.short { width: 50%; }

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/LoadingSkeleton.vue
git commit -m "feat: add LoadingSkeleton component with card and list modes"
```

---

### Task 4: Create EmptyState.vue

**Files:**
- Create: `src/components/EmptyState.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <div class="empty-state">
    <div class="empty-icon" v-html="icons[icon]"></div>
    <p class="empty-message">{{ message }}</p>
    <button v-if="action" class="empty-action" @click="$emit('action-click')">{{ action }}</button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: 'content' },
  message: { type: String, default: '暂无内容' },
  action: { type: String, default: '' },
});

defineEmits(['action-click']);

const icons = {
  content: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 8h10M7 12h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  search: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  bell: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.7 21a2 2 0 01-3.4 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  bookmark: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M5 3h14a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
};
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 40vh;
  transform: translateY(-50%);
}

.empty-icon {
  color: var(--text-dim);
  margin-bottom: var(--space-md);
}

.empty-message {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-bottom: var(--space-lg);
}

.empty-action {
  background: none;
  border: none;
  color: var(--primary);
  font-size: var(--text-sm);
  cursor: pointer;
  padding: var(--space-sm) var(--space-md);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/EmptyState.vue
git commit -m "feat: add EmptyState component with icon options"
```

---

### Task 5: Create ListCard.vue

**Files:**
- Create: `src/components/ListCard.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <div class="list-card" @click="$router.push(`/content/${item.id}`)">
    <img :src="item.cover_image" :alt="item.title" class="thumbnail" loading="lazy" />
    <div class="info">
      <h3 class="title">{{ item.title }}</h3>
      <div class="meta">
        <span class="author">@{{ item.author_nickname }}</span>
        <span class="likes">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" fill="currentColor" transform="scale(0.9) translate(1,1)"/></svg>
          {{ item.like_count || 0 }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true },
});
</script>

<style scoped>
.list-card {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  transition: background 0.15s;
}

.list-card:active {
  background: var(--surface-hover);
}

.thumbnail {
  width: 120px;
  height: 90px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  flex-shrink: 0;
  background: var(--surface-hover);
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.title {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text);
  line-height: var(--lh-tight);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: var(--space-sm);
}

.meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.author {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.likes {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ListCard.vue
git commit -m "feat: add ListCard horizontal card component"
```

---

### Task 6: Migrate FeedCard.vue and TabBar.vue to tokens

**Files:**
- Modify: `src/components/FeedCard.vue`
- Modify: `src/components/TabBar.vue`

- [ ] **Step 1: Update FeedCard.vue spacing**

Replace hardcoded pixel values in FeedCard.vue's `<style scoped>`:

Change `.info` padding from `10px 10px 12px` to `var(--space-sm) var(--space-sm) var(--space-md)`.

Change `.info h3` `font-size: 13px` to `font-size: var(--text-sm)` and `margin-bottom: 6px` to `margin-bottom: var(--space-xs)`.

Change `.featured .info h3` `font-size: 15px` to `font-size: var(--text-base)` and `margin-bottom: 8px` to `margin-bottom: var(--space-sm)`.

Change `.meta` `font-size: 11px` to `font-size: var(--text-xs)`.

Change `.duration` and `.tag` `font-size: 11px` to `font-size: var(--text-xs)`.

Change `.featured .duration` `font-size: 12px` to `font-size: var(--text-xs)`.

- [ ] **Step 2: Update TabBar.vue spacing**

In TabBar.vue's `<style scoped>`:

Change `.label` `font-size: 10px` to `font-size: var(--text-xs)`.

Change `.badge` `font-size: 10px` to `font-size: var(--text-xs)`.

- [ ] **Step 3: Commit**

```bash
git add src/components/FeedCard.vue src/components/TabBar.vue
git commit -m "refactor: migrate FeedCard and TabBar to design tokens"
```

---

### Task 7: Update HomePage.vue

**Files:**
- Modify: `src/pages/HomePage.vue`

- [ ] **Step 1: Replace header and add skeleton/empty states**

Replace the full content of `src/pages/HomePage.vue`:

```vue
<template>
  <div class="home-page">
    <PageHeader variant="dark" :show-logo="true">
      <nav class="header-tabs">
        <span v-for="tab in headerTabs" :key="tab" class="header-tab" :class="{ active: activeTab === tab }" @click="activeTab = tab">{{ tab }}</span>
      </nav>
      <template #actions>
        <div class="search-btn" @click="$router.push('/search')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#fff" stroke-width="2"/>
            <path d="M16 16l4 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      </template>
    </PageHeader>

    <div class="feed-content">
      <LoadingSkeleton v-if="items.length === 0 && loading" mode="card" :count="4" />

      <template v-else-if="items.length > 0">
        <FeedCard :item="items[0]" :featured="true" class="featured-card" />
        <div class="feed-grid" v-if="items.length > 1">
          <FeedCard v-for="item in items.slice(1)" :key="item.id" :item="item" />
        </div>
        <div v-if="loading" class="grid-skeleton-wrap">
          <LoadingSkeleton mode="card" :count="2" />
        </div>
        <div v-if="finished && items.length > 3" class="finished">— 已经到底了 —</div>
      </template>

      <EmptyState v-else icon="content" message="暂无内容，下拉刷新试试" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import FeedCard from '../components/FeedCard.vue';
import PageHeader from '../components/PageHeader.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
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
.feed-content {
  padding: var(--space-md) var(--page-padding) var(--space-sm);
}

.featured-card {
  margin-bottom: var(--space-md);
}

.feed-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

.header-tabs {
  display: flex;
  gap: var(--space-xl);
  align-items: center;
}

.header-tab {
  color: rgba(255,255,255,0.6);
  font-size: var(--text-base);
  font-weight: 500;
  cursor: pointer;
  position: relative;
  padding: var(--space-xs) 0;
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

.search-btn {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.grid-skeleton-wrap {
  margin-top: var(--space-md);
}

.finished {
  text-align: center;
  padding: var(--space-xl);
  color: var(--text-dim);
  font-size: var(--text-sm);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/HomePage.vue
git commit -m "feat: update HomePage with PageHeader, LoadingSkeleton, EmptyState, tokens"
```

---

### Task 8: Update PublishPage.vue

**Files:**
- Modify: `src/pages/PublishPage.vue`

- [ ] **Step 1: Replace header with PageHeader**

Replace the full content of `src/pages/PublishPage.vue`:

```vue
<template>
  <div class="publish-page">
    <PageHeader :show-back="true" title="发布内容" />
    <ContentEditor @submit="handlePublish" />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import PageHeader from '../components/PageHeader.vue';
import ContentEditor from '../components/ContentEditor.vue';
import { createContent } from '../api/contents.js';

const router = useRouter();
async function handlePublish(data) {
  await createContent(data);
  router.push('/');
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/PublishPage.vue
git commit -m "feat: update PublishPage with PageHeader"
```

---

### Task 9: Update NotificationPage.vue

**Files:**
- Modify: `src/pages/NotificationPage.vue`

- [ ] **Step 1: Add PageHeader, type icons, and EmptyState**

Replace the full content of `src/pages/NotificationPage.vue`:

```vue
<template>
  <div class="notification-page">
    <PageHeader :show-logo="true" title="消息" />
    <LoadingSkeleton v-if="loading" mode="list" :count="5" />
    <EmptyState v-else-if="!notifications.length" icon="bell" message="暂无消息" />
    <template v-else>
      <div v-for="n in notifications" :key="n.id" class="notif-item" :class="{ unread: !n.is_read }">
        <div class="notif-icon" v-html="typeIcons[n.type] || typeIcons.default"></div>
        <div class="notif-body">
          <div class="notif-text">{{ notifText(n) }}</div>
          <div class="notif-time">{{ formatTime(n.created_at) }}</div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getNotifications, readAllNotifications } from '../api/users.js';
import PageHeader from '../components/PageHeader.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';

const notifications = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await getNotifications();
    notifications.value = res.data.notifications;
    await readAllNotifications();
  } finally {
    loading.value = false;
  }
});

const typeIcons = {
  like: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" fill="var(--primary)" transform="scale(0.85) translate(2,2)"/></svg>',
  comment: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 12c0 4.4-4 8-9 8-1.6 0-3.1-.3-4.4-.9L3 21l1.5-4C3.6 15.4 3 13.8 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  review_approved: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="var(--success)" stroke-width="1.8"/><path d="M8 12l3 3 5-6" stroke="var(--success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  review_rejected: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="var(--error)" stroke-width="1.8"/><path d="M9 9l6 6M15 9l-6 6" stroke="var(--error)" stroke-width="2" stroke-linecap="round"/></svg>',
  default: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="var(--text-dim)" stroke-width="1.8"/><path d="M12 8v4M12 16h.01" stroke="var(--text-dim)" stroke-width="2" stroke-linecap="round"/></svg>',
};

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
.notif-item {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md) var(--page-padding);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  align-items: flex-start;
}

.notif-item.unread {
  border-left: 3px solid var(--primary);
  background: var(--surface-hover);
}

.notif-icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--accent-light);
}

.notif-body {
  flex: 1;
}

.notif-text {
  font-size: var(--text-sm);
  color: var(--text);
  line-height: var(--lh-normal);
}

.notif-time {
  font-size: var(--text-xs);
  color: var(--text-dim);
  margin-top: var(--space-xs);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/NotificationPage.vue
git commit -m "feat: update NotificationPage with PageHeader, type icons, EmptyState"
```

---

### Task 10: Update DiscoverPage.vue

**Files:**
- Modify: `src/pages/DiscoverPage.vue`

- [ ] **Step 1: Full content layout with PageHeader, sections, skeleton**

Replace the full content of `src/pages/DiscoverPage.vue`:

```vue
<template>
  <div class="discover-page">
    <PageHeader :show-logo="true" title="发现">
      <template #actions>
        <div class="search-btn" @click="$router.push('/search')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/>
            <path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      </template>
    </PageHeader>

    <LoadingSkeleton v-if="loading" mode="card" :count="4" />

    <template v-else>
      <!-- Hot topics -->
      <section v-if="tags.length" class="section">
        <h3 class="section-title">热门话题</h3>
        <div class="topic-scroll">
          <span v-for="t in tags" :key="t.id" class="topic-chip" @click="$router.push(`/search?tag=${t.name}`)">#{{ t.name }}</span>
        </div>
      </section>

      <!-- Popular content -->
      <section v-if="popular.length" class="section">
        <h3 class="section-title">热门内容</h3>
        <div class="content-grid">
          <FeedCard v-for="item in popular" :key="item.id" :item="item" />
        </div>
      </section>

      <EmptyState v-if="!tags.length && !popular.length" icon="content" message="暂无发现内容" />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import client from '../api/client.js';
import PageHeader from '../components/PageHeader.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import FeedCard from '../components/FeedCard.vue';

const tags = ref([]);
const popular = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const [tagsRes, popRes] = await Promise.all([
      client.get('/tags'),
      client.get('/contents?sort=popular&limit=6'),
    ]);
    tags.value = tagsRes.data.tags || [];
    popular.value = popRes.data.contents || [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.section {
  padding: var(--space-md) var(--page-padding) 0;
}

.section-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text);
  margin-bottom: var(--space-md);
}

.topic-scroll {
  display: flex;
  gap: var(--space-sm);
  overflow-x: auto;
  padding-bottom: var(--space-sm);
  -webkit-overflow-scrolling: touch;
}

.topic-scroll::-webkit-scrollbar { display: none; }

.topic-chip {
  flex-shrink: 0;
  padding: var(--space-sm) var(--space-md);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: var(--text-sm);
  color: var(--primary-light);
  cursor: pointer;
  transition: border-color 0.2s;
  white-space: nowrap;
}

.topic-chip:hover { border-color: var(--primary); }

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

.search-btn {
  cursor: pointer;
  display: flex;
  align-items: center;
  color: var(--text-secondary);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/DiscoverPage.vue
git commit -m "feat: update DiscoverPage with full layout, PageHeader, LoadingSkeleton"
```

---

### Task 11: Update SearchPage.vue

**Files:**
- Modify: `src/pages/SearchPage.vue`

- [ ] **Step 1: Add PageHeader, ListCard, search history, empty state**

Replace the full content of `src/pages/SearchPage.vue`:

```vue
<template>
  <div class="search-page">
    <PageHeader :show-back="true">
      <template #actions>
        <input v-model="query" @keyup.enter="search" placeholder="搜索内容..." autofocus class="search-input" />
      </template>
    </PageHeader>

    <!-- Search history -->
    <div v-if="!searched && history.length" class="history-section">
      <div class="history-header">
        <h3>搜索历史</h3>
        <button class="clear-btn" @click="clearHistory">清除</button>
      </div>
      <div class="history-chips">
        <span v-for="(h, i) in history" :key="i" class="history-chip" @click="query = h; search()">
          {{ h }}
          <button class="chip-x" @click.stop="removeHistory(i)">x</button>
        </span>
      </div>
    </div>

    <!-- Results -->
    <LoadingSkeleton v-if="searching" mode="list" :count="5" />
    <EmptyState v-else-if="searched && !results.length" icon="search" message="未找到相关内容" />
    <template v-else>
      <ListCard v-for="item in results" :key="item.id" :item="item" />
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { searchContents } from '../api/contents.js';
import PageHeader from '../components/PageHeader.vue';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';

const query = ref('');
const results = ref([]);
const searched = ref(false);
const searching = ref(false);
const history = ref(JSON.parse(localStorage.getItem('search_history') || '[]'));

async function search() {
  const q = query.value.trim();
  if (!q) return;
  searching.value = true;
  searched.value = true;
  try {
    const res = await searchContents(q);
    results.value = res.data.contents;
    addHistory(q);
  } finally {
    searching.value = false;
  }
}

function addHistory(q) {
  const h = history.value.filter(x => x !== q);
  h.unshift(q);
  history.value = h.slice(0, 10);
  localStorage.setItem('search_history', JSON.stringify(history.value));
}

function removeHistory(i) {
  history.value.splice(i, 1);
  localStorage.setItem('search_history', JSON.stringify(history.value));
}

function clearHistory() {
  history.value = [];
  localStorage.removeItem('search_history');
}
</script>

<style scoped>
.search-input {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: var(--text-base);
  outline: none;
  background: var(--bg);
  color: var(--text);
  min-width: 0;
}

.search-input:focus { border-color: var(--primary); }
.search-input::placeholder { color: var(--text-dim); }

.history-section {
  padding: var(--space-md) var(--page-padding);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.history-header h3 {
  font-size: var(--text-sm);
  color: var(--text-muted);
  font-weight: 500;
}

.clear-btn {
  background: none;
  border: none;
  color: var(--text-dim);
  font-size: var(--text-xs);
  cursor: pointer;
}

.history-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.history-chip {
  padding: var(--space-xs) var(--space-md);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.chip-x {
  background: none;
  border: none;
  color: var(--text-dim);
  font-size: var(--text-xs);
  cursor: pointer;
  padding: 0;
  line-height: 1;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/SearchPage.vue
git commit -m "feat: update SearchPage with PageHeader, ListCard, search history, empty state"
```

---

### Task 12: Update ProfilePage.vue

**Files:**
- Modify: `src/pages/ProfilePage.vue`

- [ ] **Step 1: Add PageHeader, stats row, ListCard, styled logout**

Replace the full content of `src/pages/ProfilePage.vue`:

```vue
<template>
  <div class="profile-page">
    <PageHeader :show-logo="true" title="我" />

    <LoadingSkeleton v-if="loading" mode="list" :count="4" />

    <template v-else-if="user">
      <div class="profile-card">
        <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
        <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
        <div class="bio">{{ user.bio || '这个人很懒，什么都没写' }}</div>
        <div class="stats">
          <span>{{ user.content_count || 0 }} 条内容</span>
          <span>{{ user.follower_count || 0 }} 粉丝</span>
          <span>{{ user.following_count || 0 }} 关注</span>
        </div>
        <button v-if="user.role === 'user'" @click="applyCreator" class="apply-btn">申请认证创作者</button>
      </div>

      <div class="tabs">
        <button :class="{ active: tab === 'contents' }" @click="switchTab('contents')">我的发布</button>
        <button :class="{ active: tab === 'bookmarks' }" @click="switchTab('bookmarks')">我的收藏</button>
      </div>

      <EmptyState v-if="!list.length" :icon="tab === 'bookmarks' ? 'bookmark' : 'content'" :message="tab === 'bookmarks' ? '暂无收藏' : '暂无发布'" />
      <template v-else>
        <ListCard v-for="item in list" :key="item.id" :item="item" />
      </template>

      <button class="logout" @click="handleLogout">退出登录</button>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth.js';
import { getUserProfile, getUserContents, getUserBookmarks } from '../api/users.js';
import client from '../api/client.js';
import PageHeader from '../components/PageHeader.vue';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';

const authStore = useAuthStore();
const user = ref(null);
const tab = ref('contents');
const list = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    await authStore.fetchUser();
    user.value = authStore.user;
    await loadTab();
  } finally {
    loading.value = false;
  }
});

async function loadTab() {
  const res = tab.value === 'contents' ? await getUserContents() : await getUserBookmarks();
  list.value = res.data.contents || res.data.bookmarks;
}

async function switchTab(t) {
  tab.value = t;
  await loadTab();
}

async function applyCreator() {
  await client.post('/users/me/apply-creator');
  await authStore.fetchUser();
  user.value = authStore.user;
}

function handleLogout() { authStore.logout(); window.location.href = '/login'; }
</script>

<style scoped>
.profile-card {
  background: var(--surface);
  padding: var(--space-xl) var(--page-padding);
  text-align: center;
  margin-bottom: 1px;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  margin-bottom: var(--space-sm);
  object-fit: cover;
  background: var(--surface-hover);
}

.name {
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--text);
}

.v-badge {
  display: inline-block;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 4px;
  vertical-align: middle;
}

.bio {
  color: var(--text-muted);
  font-size: var(--text-sm);
  margin: var(--space-sm) 0;
}

.stats {
  display: flex;
  justify-content: center;
  gap: var(--space-xl);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-top: var(--space-md);
}

.apply-btn {
  padding: 6px var(--space-lg);
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  border: none;
  border-radius: 16px;
  font-size: var(--text-sm);
  cursor: pointer;
  margin-top: var(--space-md);
}

.tabs {
  display: flex;
  background: var(--surface);
  margin-top: var(--space-sm);
}

.tabs button {
  flex: 1;
  padding: var(--space-md);
  border: none;
  background: none;
  font-size: var(--text-sm);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  color: var(--text-muted);
  transition: 0.2s;
}

.tabs button.active {
  border-bottom-color: var(--primary);
  color: var(--primary);
}

.logout {
  display: block;
  width: 90%;
  margin: var(--space-xl) auto;
  padding: var(--space-md);
  background: none;
  border: none;
  border-radius: var(--radius);
  color: var(--error);
  font-size: var(--text-sm);
  cursor: pointer;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/ProfilePage.vue
git commit -m "feat: update ProfilePage with PageHeader, stats, ListCard, styled logout"
```

---

### Task 13: Update UserPage.vue

**Files:**
- Modify: `src/pages/UserPage.vue`

- [ ] **Step 1: Add PageHeader, ListCard, follow button**

Replace the full content of `src/pages/UserPage.vue`:

```vue
<template>
  <div class="user-page">
    <PageHeader :show-back="true" />

    <LoadingSkeleton v-if="loading" mode="list" :count="4" />

    <template v-else-if="user">
      <div class="profile-card">
        <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
        <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
        <div class="bio">{{ user.bio }}</div>
        <div class="stats">
          <span>{{ user.content_count || 0 }} 条内容</span>
          <span>{{ user.follower_count || 0 }} 粉丝</span>
        </div>
        <button class="follow-btn" :class="{ following: user.is_following }" @click="toggleFollow">
          {{ user.is_following ? '已关注' : '关注' }}
        </button>
      </div>

      <EmptyState v-if="!contents.length" icon="content" message="暂无内容" />
      <template v-else>
        <ListCard v-for="item in contents" :key="item.id" :item="item" />
      </template>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getUserPage } from '../api/users.js';
import client from '../api/client.js';
import PageHeader from '../components/PageHeader.vue';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';

const route = useRoute();
const user = ref(null);
const contents = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await getUserPage(route.params.id);
    user.value = res.data.user;
    contents.value = res.data.contents;
  } finally {
    loading.value = false;
  }
});

async function toggleFollow() {
  const res = await client.post(`/users/${user.value.id}/follow`);
  user.value.is_following = res.data.following;
}
</script>

<style scoped>
.profile-card {
  background: var(--surface);
  padding: var(--space-xl) var(--page-padding);
  text-align: center;
  margin-bottom: var(--space-sm);
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--surface-hover);
}

.name {
  font-size: var(--text-xl);
  font-weight: 600;
  margin: var(--space-sm) 0;
  color: var(--text);
}

.v-badge {
  display: inline-block;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 4px;
  vertical-align: middle;
}

.bio {
  color: var(--text-muted);
  font-size: var(--text-sm);
  margin: var(--space-xs) 0;
}

.stats {
  display: flex;
  justify-content: center;
  gap: var(--space-xl);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-top: var(--space-sm);
}

.follow-btn {
  margin-top: var(--space-md);
  padding: var(--space-sm) var(--space-xl);
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: var(--text-sm);
  cursor: pointer;
  transition: opacity 0.2s;
}

.follow-btn.following {
  background: var(--surface-hover);
  color: var(--text-muted);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/UserPage.vue
git commit -m "feat: update UserPage with PageHeader, ListCard, follow button"
```

---

### Task 14: Update ContentDetailPage.vue

**Files:**
- Modify: `src/pages/ContentDetailPage.vue`

- [ ] **Step 1: Add PageHeader, SVG icons, fixed comment input**

Replace the full content of `src/pages/ContentDetailPage.vue`:

```vue
<template>
  <div class="detail-page" v-if="content">
    <PageHeader :show-back="true" :title="content.title" variant="light" />

    <div class="detail-body">
      <div class="author-row">
        <img :src="content.author_avatar || '/default-avatar.png'" class="avatar" @click="$router.push(`/user/${content.user_id}`)" />
        <div class="author-info">
          <div class="name">{{ content.author_nickname }} <span v-if="content.author_role === 'creator'" class="v-badge">V</span></div>
          <div class="time">{{ formatTime(content.created_at) }}</div>
        </div>
        <button v-if="!isOwnContent" class="follow-btn" :class="{ following: content.is_following_author }" @click="toggleFollowAuthor">
          {{ content.is_following_author ? '已关注' : '关注' }}
        </button>
      </div>

      <div class="cover-image" v-if="content.cover_image">
        <img :src="content.cover_image" :alt="content.title" />
      </div>

      <div class="body" v-html="renderBody(content.body)"></div>

      <video v-if="content.type === 'video' && content.video_url" :src="content.video_url" controls class="video-player"></video>

      <div class="tags" v-if="content.tags">
        <span v-for="t in content.tags" :key="t.id" class="tag">{{ t.name }}</span>
      </div>

      <div class="action-bar">
        <button @click="handleLike" :class="{ active: content.is_liked }" class="action-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" :fill="content.is_liked ? 'var(--primary)' : 'none'" stroke="currentColor" stroke-width="1.8" transform="scale(0.85) translate(2,2)"/></svg>
          <span>{{ content.like_count }}</span>
        </button>
        <button @click="handleBookmark" :class="{ active: content.is_bookmarked }" class="action-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 3h14a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" :fill="content.is_bookmarked ? 'var(--primary)' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
          <span>{{ content.bookmark_count }}</span>
        </button>
        <button @click="scrollToComment" class="action-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M21 12c0 4.4-4 8-9 8-1.6 0-3.1-.3-4.4-.9L3 21l1.5-4C3.6 15.4 3 13.8 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>{{ content.comment_count }}</span>
        </button>
        <button @click="handleShare" class="action-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 12v8a1 1 0 001 1h14a1 1 0 001-1v-8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 6l-4-4-4 4M12 2v13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>分享</span>
        </button>
      </div>

      <CommentList :comments="comments" :total="content.comment_count" />
    </div>

    <!-- Fixed comment input -->
    <div class="comment-input-bar">
      <input v-model="commentText" @keyup.enter="postComment" placeholder="写评论..." class="comment-input" />
      <button @click="postComment" class="send-btn" :disabled="!commentText.trim()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M22 2L15 22l-4-9-9-4L22 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { getContent, getComments, toggleLike, toggleBookmark, createComment } from '../api/contents.js';
import client from '../api/client.js';
import CommentList from '../components/CommentList.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const authStore = useAuthStore();
const content = ref(null);
const comments = ref([]);
const commentText = ref('');

const isOwnContent = computed(() => content.value?.user_id === authStore.user?.id);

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

async function toggleFollowAuthor() {
  const res = await client.post(`/users/${content.value.user_id}/follow`);
  content.value.is_following_author = res.data.following;
}

function scrollToComment() { document.querySelector('.comment-list')?.scrollIntoView({ behavior: 'smooth' }); }

function handleShare() { navigator.share?.({ title: content.value.title, url: window.location.href }); }

async function postComment() {
  if (!commentText.value.trim()) return;
  await createComment(content.value.id, { body: commentText.value });
  commentText.value = '';
  const cRes = await getComments(route.params.id);
  comments.value = cRes.data.comments;
  content.value.comment_count++;
}

function formatTime(t) {
  const d = new Date(t + 'Z');
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.detail-page {
  background: var(--bg);
  min-height: 100vh;
  padding-bottom: 60px;
}

.detail-body {
  padding-bottom: var(--space-md);
}

.author-row {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md) var(--page-padding);
  background: var(--surface);
  margin-bottom: 1px;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--surface-hover);
  cursor: pointer;
  object-fit: cover;
}

.author-info { flex: 1; }

.name {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text);
}

.v-badge {
  display: inline-block;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  vertical-align: middle;
}

.time {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.follow-btn {
  padding: var(--space-xs) var(--space-lg);
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  border: none;
  border-radius: 16px;
  font-size: var(--text-sm);
  cursor: pointer;
}

.follow-btn.following {
  background: var(--surface-hover);
  color: var(--text-muted);
}

.cover-image {
  background: var(--surface);
  margin-bottom: 1px;
}

.cover-image img {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  display: block;
}

.body {
  padding: var(--space-lg);
  font-size: var(--text-base);
  line-height: var(--lh-relaxed);
  color: var(--text-secondary);
  background: var(--surface);
  margin-bottom: 1px;
}

.body :deep(h3), .body :deep(h4) { color: var(--text); margin: var(--space-lg) 0 var(--space-sm); }
.body :deep(p) { margin: var(--space-sm) 0; }
.body :deep(ul) { padding-left: 20px; }
.body :deep(li) { margin: var(--space-xs) 0; color: var(--text-muted); }

.video-player { width: 100%; max-height: 400px; }

.tags {
  padding: var(--space-md) var(--page-padding);
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
  background: var(--surface);
  margin-bottom: 1px;
}

.tag {
  padding: var(--space-xs) var(--space-md);
  background: var(--accent-light);
  border: 1px solid var(--border-glow);
  border-radius: 16px;
  font-size: var(--text-xs);
  color: var(--primary-light);
}

.action-bar {
  display: flex;
  justify-content: space-around;
  padding: var(--space-md) var(--page-padding);
  background: var(--surface);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: none;
  border: none;
  font-size: var(--text-xs);
  cursor: pointer;
  padding: var(--space-xs);
  color: var(--text-muted);
  transition: color 0.2s;
}

.action-btn.active { color: var(--primary); }

.comment-input-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--page-padding);
  background: var(--surface);
  border-top: 1px solid var(--border);
  z-index: 50;
  padding-bottom: calc(var(--space-sm) + env(safe-area-inset-bottom));
}

.comment-input {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: var(--text-sm);
  outline: none;
  background: var(--bg);
  color: var(--text);
}

.comment-input:focus { border-color: var(--primary); }
.comment-input::placeholder { color: var(--text-dim); }

.send-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary);
  border: none;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.send-btn:disabled { opacity: 0.4; cursor: default; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/ContentDetailPage.vue
git commit -m "feat: update ContentDetailPage with PageHeader, SVG icons, fixed comment input"
```

---

### Task 15: Add page transitions to App.vue

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: Add transition CSS**

Add a page transition class to the `<router-view>` and add the CSS. Replace `src/App.vue` content:

```vue
<template>
  <div id="app-root">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    <TabBar v-if="showTabBar" />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import TabBar from './components/TabBar.vue';

const route = useRoute();
const showTabBar = computed(() => {
  return ['Home', 'Discover', 'Notifications', 'Profile'].some(
    name => route.name === name
  );
});
</script>

<style>
#app-root { padding-bottom: 60px; }

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/App.vue
git commit -m "feat: add page transition fade animation"
```

---

## Self-Review

**1. Spec coverage:**

| Spec Section | Covered by Task |
|---|---|
| 1.1 PageHeader.vue | Task 2 |
| 1.2 LoadingSkeleton.vue | Task 3 |
| 1.3 EmptyState.vue | Task 4 |
| 1.4 ListCard.vue | Task 5 |
| 2.1 FeedCard.vue token migration | Task 6 |
| 2.2 TabBar.vue token migration | Task 6 |
| 3.1 HomePage | Task 7 |
| 3.2 ContentDetailPage | Task 14 |
| 3.3 DiscoverPage | Task 10 |
| 3.4 SearchPage | Task 11 |
| 3.5 ProfilePage | Task 12 |
| 3.6 UserPage | Task 13 |
| 3.7 NotificationPage | Task 9 |
| 3.8 PublishPage | Task 8 |
| 3.9 LoginPage | No changes (spec says "none") |
| 4 Theme Tokens | Task 1 |
| 5.1 Skeleton Loading | Tasks 7, 9, 10, 11, 12, 13 |
| 5.2 Pull-to-refresh | Deferred — useInfiniteScroll.refresh() exists, touch handlers need testing on device |
| 5.3 Empty States | Tasks 7, 10, 11, 12, 13, 14 |
| 5.4 Page Transitions | Task 15 |

**2. Placeholder scan:** No TBD, TODO, or placeholder patterns found.

**3. Type consistency:** All components use the same prop names (`item`, `mode`, `count`, `icon`, `message`, `action`). PageHeader props match across all page usages. ListCard and FeedCard both expect `item` with `.id`, `.cover_image`, `.title`, `.author_nickname`, `.like_count`.

**Note:** Pull-to-refresh (section 5.2) requires device touch testing and is deferred to a follow-up. The `useInfiniteScroll.refresh()` method already exists.
