# 知识库分类导航 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 重构飞钓App首页为4Tab分类导航（推荐/对象鱼/抛投课堂/知识），支持双层分类体系和鱼种关联毛钩。

**Architecture:** 后端新增categories表和fish_flies关联表，扩展contents表增加category_id字段。新建category service和routes。前端改造HomePage的tabs，新建鱼种详情页和知识子板块页。

**Tech Stack:** Vue 3 + Vue Router, Express.js, SQLite (better-sqlite3)

---

## File Structure

**Backend — 新建:**
- `backend/src/services/categories.js` — 分类CRUD + 鱼种关联毛钩查询

**Backend — 修改:**
- `backend/src/db/schema.js` — 新增categories表、fish_flies表、contents.category_id字段、seed分类数据、迁移旧wiki
- `backend/src/routes/contents.js` — feed支持category_id筛选
- `backend/src/index.js` — 注册categories路由

**Backend — 新建:**
- `backend/src/routes/categories.js` — 分类API路由

**Frontend — 新建:**
- `frontend/src/api/categories.js` — 分类API客户端
- `frontend/src/pages/FishDetailPage.vue` — 鱼种详情页（含关联毛钩）
- `frontend/src/pages/KnowledgePage.vue` — 知识子板块页

**Frontend — 修改:**
- `frontend/src/pages/HomePage.vue` — 4Tab改造
- `frontend/src/pages/ContentDetailPage.vue` — 添加面包屑
- `frontend/src/router/index.js` — 新路由

---

### Task 1: 数据库 — categories表 + fish_flies表

**Files:**
- Modify: `backend/src/db/schema.js`

- [ ] **Step 1: 在schema.js的initSchema函数中，CREATE TABLE语句块末尾追加两张新表**

在 `CREATE TABLE IF NOT EXISTS product_reviews` 的 `);` 后面追加：

```js
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id INTEGER REFERENCES categories(id),
      name TEXT NOT NULL,
      icon TEXT,
      cover_image TEXT,
      description TEXT DEFAULT '',
      type TEXT NOT NULL DEFAULT 'wiki' CHECK(type IN ('fish','cast','wiki')),
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fish_flies (
      fish_id INTEGER NOT NULL REFERENCES categories(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      sort_order INTEGER DEFAULT 0,
      PRIMARY KEY (fish_id, content_id)
    );
```

- [ ] **Step 2: 在schema.js末尾migration区域追加contents.category_id字段迁移**

在最后一个 `console.log('Schema initialized');` 之前追加：

```js
  // Migrate: add category_id to contents
  const contentCols = db.prepare("PRAGMA table_info(contents)").all().map(c => c.name);
  if (!contentCols.includes('category_id')) {
    db.exec('ALTER TABLE contents ADD COLUMN category_id INTEGER REFERENCES categories(id)');
    console.log('Migrated: added contents.category_id');
  }
```

- [ ] **Step 3: 在seed区域追加分类数据seed逻辑**

在 event seed 之后追加：

```js
  // Seed categories
  const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get();
  if (catCount.c === 0) {
    const cats = [
      // 一级分类
      [null, '对象鱼', null, null, '', 'fish', 1],
      [null, '抛投课堂', null, null, '', 'cast', 2],
      [null, '绑制知识', null, null, '', 'wiki', 3],
      [null, '装备知识', null, null, '', 'wiki', 4],
      [null, '作钓知识', null, null, '', 'wiki', 5],
      // 对象鱼 二级
      [1, '翘嘴', null, null, '中上层肉食性鱼类，性格凶猛，路亚和飞钓均可', 'fish', 1],
      [1, '鲈鱼', null, null, '淡水鲈鱼，飞钓热门鱼种', 'fish', 2],
      [1, '虹鳟', null, null, '冷水性鱼类，飞钓经典目标鱼', 'fish', 3],
      [1, '褐鳟', null, null, '冷水性鱼类，对毛钩选择挑剔', 'fish', 4],
      [1, '溪鳟', null, null, '小型冷水鱼，溪流飞钓首选', 'fish', 5],
      [1, '马口', null, null, '小型掠食性鱼类，溪流飞钓入门首选', 'fish', 6],
      // 抛投课堂 二级
      [2, '滚抛', null, null, '', 'cast', 1],
      [2, '过头抛', null, null, '', 'cast', 2],
      [2, 'Spey', null, null, '', 'cast', 3],
      // 绑制知识 二级
      [3, '干式毛钩', null, null, '', 'wiki', 1],
      [3, '湿蝇', null, null, '', 'wiki', 2],
      [3, '若虫', null, null, '', 'wiki', 3],
      [3, '饰带/带条', null, null, '', 'wiki', 4],
      [3, '陆生', null, null, '', 'wiki', 5],
      [3, '鲈鱼饵', null, null, '', 'wiki', 6],
      // 装备知识 二级
      [4, '杆', null, null, '', 'wiki', 1],
      [4, '轮', null, null, '', 'wiki', 2],
      [4, '线组', null, null, '', 'wiki', 3],
      [4, '线结', null, null, '', 'wiki', 4],
      // 作钓知识 二级
      [5, '安全', null, null, '', 'wiki', 1],
      [5, '涉水', null, null, '', 'wiki', 2],
      [5, '钓鱼', null, null, '', 'wiki', 3],
      [5, '收纳', null, null, '', 'wiki', 4],
    ];
    const insCat = db.prepare('INSERT INTO categories (parent_id, name, icon, cover_image, description, type, sort_order) VALUES (?,?,?,?,?,?,?)');
    for (const c of cats) insCat.run(...c);
    console.log(`Seeded ${cats.length} categories`);
  }
```

- [ ] **Step 4: 在seed区域追加旧wiki分类迁移**

在分类seed之后追加：

```js
  // Migrate: assign category_id to existing wiki contents
  const uncatCount = db.prepare("SELECT COUNT(*) as c FROM contents WHERE category_id IS NULL AND status = 'published'").get();
  if (uncatCount.c > 0) {
    // 查找二级分类的id（它们是动态生成的，需要查询）
    const dryFly = db.prepare("SELECT id FROM categories WHERE name = '干式毛钩'").get();
    const wetFly = db.prepare("SELECT id FROM categories WHERE name = '湿蝇'").get();
    const nymph = db.prepare("SELECT id FROM categories WHERE name = '若虫'").get();
    const streamer = db.prepare("SELECT id FROM categories WHERE name = '饰带/带条'").get();
    if (dryFly && wetFly && nymph && streamer) {
      // 旧wiki按title特征分配二级分类（简单启发式）
      // 先全部归到绑制知识的一级分类下的二级分类
      // 按创建顺序：前43篇→干式毛钩，接下来28篇→湿蝇，再39篇→若虫，最后40篇→饰带
      const allWikis = db.prepare("SELECT id FROM contents WHERE category_id IS NULL AND status = 'published' ORDER BY id ASC").all();
      const boundaries = [43, 43+28, 43+28+39]; // 干式, 湿蝇, 若虫的分界线
      const catMap = [dryFly.id, wetFly.id, nymph.id, streamer.id];
      const updateStmt = db.prepare('UPDATE contents SET category_id = ? WHERE id = ?');
      for (let i = 0; i < allWikis.length; i++) {
        let catIdx = 0;
        if (i >= boundaries[2]) catIdx = 3;
        else if (i >= boundaries[1]) catIdx = 2;
        else if (i >= boundaries[0]) catIdx = 1;
        updateStmt.run(catMap[catIdx], allWikis[i].id);
      }
      console.log(`Migrated ${allWikis.length} wiki contents to categories`);
    }
  }
```

- [ ] **Step 5: 启动后端验证**

Run: `cd backend && timeout 5 node src/index.js 2>&1 || true`
Expected: 看到 `Seeded XX categories` 和 `Migrated XX wiki contents to categories`

- [ ] **Step 6: Commit**

```bash
git add backend/src/db/schema.js
git commit -m "feat: add categories table, fish_flies table, seed taxonomy data, migrate wiki categories"
```

---

### Task 2: 后端 — 分类Service和Routes

**Files:**
- Create: `backend/src/services/categories.js`
- Create: `backend/src/routes/categories.js`
- Modify: `backend/src/routes/contents.js`
- Modify: `backend/src/index.js`

- [ ] **Step 1: 创建 `backend/src/services/categories.js`**

```js
const db = require('../db/connection');

function getCategoryTree(type) {
  let parents = db.prepare('SELECT * FROM categories WHERE parent_id IS NULL');
  if (type) parents = db.prepare('SELECT * FROM categories WHERE parent_id IS NULL AND type = ?');
  const rows = type ? parents.all(type) : parents.all();
  return rows.map(p => ({
    ...p,
    children: db.prepare('SELECT * FROM categories WHERE parent_id = ? ORDER BY sort_order').all(p.id),
  }));
}

function getCategory(id) {
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
}

function getCategoryContents(categoryId, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  const cat = getCategory(categoryId);
  if (!cat) return [];

  // 如果是一级分类，查所有子分类的内容
  let query, params;
  if (cat.parent_id === null) {
    const childIds = db.prepare('SELECT id FROM categories WHERE parent_id = ?').all(categoryId).map(c => c.id);
    const allIds = [categoryId, ...childIds];
    const placeholders = allIds.map(() => '?').join(',');
    query = `SELECT c.*, u.nickname as author_nickname, u.avatar as author_avatar
      FROM contents c LEFT JOIN users u ON c.user_id = u.id
      WHERE c.category_id IN (${placeholders}) AND c.status = 'published'
      ORDER BY c.created_at DESC LIMIT ? OFFSET ?`;
    params = [...allIds, pageSize, offset];
  } else {
    query = `SELECT c.*, u.nickname as author_nickname, u.avatar as author_avatar
      FROM contents c LEFT JOIN users u ON c.user_id = u.id
      WHERE c.category_id = ? AND c.status = 'published'
      ORDER BY c.created_at DESC LIMIT ? OFFSET ?`;
    params = [categoryId, pageSize, offset];
  }
  return db.prepare(query).all(...params);
}

function getFishFlies(fishId) {
  return db.prepare(`
    SELECT c.id, c.title, c.cover_image, c.like_count, c.view_count, ff.sort_order
    FROM fish_flies ff JOIN contents c ON ff.content_id = c.id
    WHERE ff.fish_id = ? AND c.status = 'published'
    ORDER BY ff.sort_order ASC
  `).all(fishId);
}

function addFishFly(fishId, contentId, sortOrder = 0) {
  db.prepare('INSERT OR IGNORE INTO fish_flies (fish_id, content_id, sort_order) VALUES (?, ?, ?)').run(fishId, contentId, sortOrder);
}

function removeFishFly(fishId, contentId) {
  db.prepare('DELETE FROM fish_flies WHERE fish_id = ? AND content_id = ?').run(fishId, contentId);
}

module.exports = { getCategoryTree, getCategory, getCategoryContents, getFishFlies, addFishFly, removeFishFly };
```

- [ ] **Step 2: 创建 `backend/src/routes/categories.js`**

```js
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireShopAdmin } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { getCategoryTree, getCategory, getCategoryContents, getFishFlies, addFishFly, removeFishFly } = require('../services/categories');

// GET /api/categories
router.get('/', (req, res) => {
  const type = req.query.type;
  const tree = getCategoryTree(type || null);
  success(res, { categories: tree });
});

// GET /api/categories/:id
router.get('/:id', (req, res) => {
  const cat = getCategory(parseInt(req.params.id, 10));
  if (!cat) return fail(res, '分类不存在', 404);
  success(res, { category: cat });
});

// GET /api/categories/:id/contents
router.get('/:id/contents', (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const contents = getCategoryContents(parseInt(req.params.id, 10), page);
  success(res, { contents, page });
});

// GET /api/categories/:id/flies
router.get('/:id/flies', (req, res) => {
  const flies = getFishFlies(parseInt(req.params.id, 10));
  success(res, { flies });
});

// POST /api/categories/:id/flies
router.post('/:id/flies', auth, (req, res) => {
  const { content_id, sort_order } = req.body;
  if (!content_id) return fail(res, '缺少content_id', 422);
  addFishFly(parseInt(req.params.id, 10), content_id, sort_order || 0);
  success(res, {}, '关联已添加', 201);
});

// DELETE /api/categories/:id/flies/:contentId
router.delete('/:id/flies/:contentId', auth, (req, res) => {
  removeFishFly(parseInt(req.params.id, 10), parseInt(req.params.contentId, 10));
  success(res, {}, '关联已删除');
});

module.exports = router;
```

- [ ] **Step 3: 在 `backend/src/index.js` 注册categories路由**

在 `const shopAdminRoutes = require('./routes/shopAdmin');` 后面追加：

```js
const categoryRoutes = require('./routes/categories');
```

在 `app.use('/api/shop-admin', shopAdminRoutes);` 后面追加：

```js
app.use('/api/categories', categoryRoutes);
```

- [ ] **Step 4: 在 `backend/src/routes/contents.js` 的 feed 路由中支持 category_id 筛选**

将 feed service 修改为接受 category_id 参数。先查看 `backend/src/services/contents.js` 中的 getFeed 函数签名，然后在 `routes/contents.js` 的 feed 路由中传递：

```js
// 修改 routes/contents.js 中的 feed 路由
router.get('/feed', optionalAuth, (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const userId = req.user ? req.user.id : null;
  const categoryId = req.query.category_id ? parseInt(req.query.category_id, 10) : null;
  const contents = getFeed(userId, page, categoryId);
  success(res, { contents, page });
});
```

然后修改 `backend/src/services/contents.js` 中的 getFeed 函数，在查询中加入 category_id 筛选：

```js
function getFeed(userId, page = 1, categoryId = null, pageSize = 20) {
```

在SQL查询中，如果 categoryId 存在，追回 `AND category_id = ?` 条件。

- [ ] **Step 5: 启动验证**

Run: `cd backend && timeout 5 node src/index.js 2>&1 || true`
Expected: 无报错，Server running

- [ ] **Step 6: Commit**

```bash
git add backend/src/services/categories.js backend/src/routes/categories.js backend/src/index.js backend/src/routes/contents.js backend/src/services/contents.js
git commit -m "feat: add category service, routes, and feed category filter"
```

---

### Task 3: 前端 — 分类API + 路由

**Files:**
- Create: `frontend/src/api/categories.js`
- Modify: `frontend/src/router/index.js`

- [ ] **Step 1: 创建 `frontend/src/api/categories.js`**

```js
import client from './client.js';

export function getCategories(params = {}) {
  return client.get('/categories', { params });
}

export function getCategory(id) {
  return client.get(`/categories/${id}`);
}

export function getCategoryContents(id, params = {}) {
  return client.get(`/categories/${id}/contents`, { params });
}

export function getFishFlies(id) {
  return client.get(`/categories/${id}/flies`);
}
```

- [ ] **Step 2: 在 `frontend/src/router/index.js` 追加新路由**

在知识库路由区域（`/publish` 和 `/search` 之后）追加：

```js
  { path: '/fish/:id', name: 'FishDetail', component: () => import('../pages/FishDetailPage.vue') },
  { path: '/knowledge/:id', name: 'Knowledge', component: () => import('../pages/KnowledgePage.vue') },
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/api/categories.js frontend/src/router/index.js
git commit -m "feat: add category API client and routes for fish/knowledge pages"
```

---

### Task 4: 前端 — 首页4Tab改造

**Files:**
- Modify: `frontend/src/pages/HomePage.vue`

- [ ] **Step 1: 改造 HomePage.vue**

将 headerTabs 从 `['推荐', '热门', '关注']` 改为 `['推荐', '对象鱼', '抛投课堂', '知识']`，并为每个tab实现不同的内容区域：

- 推荐：保持现有 feed 逻辑
- 对象鱼：展示鱼种网格列表
- 抛投课堂：展示该分类内容流
- 知识：展示3个子板块入口卡片

```vue
<template>
  <div class="home-page">
    <header class="app-header">
      <PageHeader variant="dark" :show-logo="true">
        <nav class="header-tabs">
          <span v-for="tab in headerTabs" :key="tab" class="header-tab" :class="{ active: activeTab === tab }" @click="switchTab(tab)">{{ tab }}</span>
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
      <!-- 推荐 -->
      <template v-if="activeTab === '推荐'">
        <FeedCard v-if="feedItems.length > 0" :item="feedItems[0]" :featured="true" class="featured-card" />
        <div class="feed-grid" v-if="feedItems.length > 1">
          <FeedCard v-for="item in feedItems.slice(1)" :key="item.id" :item="item" />
        </div>
        <LoadingSkeleton v-if="feedLoading" mode="card" :count="4" />
        <EmptyState v-if="feedFinished && feedItems.length === 0" icon="content" message="暂无内容" />
        <div v-if="feedFinished && feedItems.length > 0" class="finished">— 已经到底了 —</div>
      </template>

      <!-- 对象鱼 -->
      <template v-if="activeTab === '对象鱼'">
        <div class="fish-grid">
          <div v-for="fish in fishList" :key="fish.id" class="fish-card" @click="$router.push(`/fish/${fish.id}`)">
            <div class="fish-icon">{{ fish.name[0] }}</div>
            <div class="fish-name">{{ fish.name }}</div>
          </div>
        </div>
        <LoadingSkeleton v-if="tabLoading" mode="list" :count="4" />
      </template>

      <!-- 抛投课堂 -->
      <template v-if="activeTab === '抛投课堂'">
        <div class="feed-grid" v-if="castItems.length > 0">
          <FeedCard v-for="item in castItems" :key="item.id" :item="item" />
        </div>
        <LoadingSkeleton v-if="tabLoading" mode="card" :count="4" />
        <EmptyState v-if="!tabLoading && castItems.length === 0" icon="content" message="抛投课堂内容即将上线" />
      </template>

      <!-- 知识 -->
      <template v-if="activeTab === '知识'">
        <div class="wiki-cards">
          <div v-for="w in wikiCategories" :key="w.id" class="wiki-entry" @click="$router.push(`/knowledge/${w.id}`)">
            <div class="wiki-icon">{{ w.name[0] }}</div>
            <div class="wiki-info">
              <div class="wiki-name">{{ w.name }}</div>
              <div class="wiki-count">{{ w.children?.length || 0 }} 个分类</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import FeedCard from '../components/FeedCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { getFeed } from '../api/contents.js';
import { getCategories, getCategoryContents } from '../api/categories.js';

const headerTabs = ['推荐', '对象鱼', '抛投课堂', '知识'];
const activeTab = ref('推荐');

// 推荐 feed
const feedItems = ref([]);
const feedLoading = ref(false);
const feedFinished = ref(false);
const feedPage = ref(1);

async function loadFeed() {
  feedLoading.value = true;
  const res = await getFeed({ page: feedPage.value });
  const newItems = res.data.contents || [];
  if (feedPage.value === 1) feedItems.value = newItems;
  else feedItems.value.push(...newItems);
  feedFinished.value = newItems.length < 20;
  feedLoading.value = false;
}

// 对象鱼
const fishList = ref([]);
// 抛投课堂
const castItems = ref([]);
// 知识
const wikiCategories = ref([]);

const tabLoading = ref(false);

async function switchTab(tab) {
  activeTab.value = tab;
  if (tab === '推荐') return;
  tabLoading.value = true;
  try {
    if (tab === '对象鱼') {
      const res = await getCategories({ type: 'fish' });
      fishList.value = res.data.categories?.[0]?.children || [];
    } else if (tab === '抛投课堂') {
      const res = await getCategoryContents(2);
      castItems.value = res.data.contents;
    } else if (tab === '知识') {
      const res = await getCategories({ type: 'wiki' });
      wikiCategories.value = res.data.categories || [];
    }
  } finally {
    tabLoading.value = false;
  }
}

function onScroll() {
  if (activeTab.value !== '推荐') return;
  if (feedFinished.value || feedLoading.value) return;
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) {
    feedPage.value++;
    loadFeed();
  }
}

onMounted(async () => {
  await loadFeed();
  window.addEventListener('scroll', onScroll);
});
onUnmounted(() => window.removeEventListener('scroll', onScroll));
</script>
```

样式追加（在现有 `<style scoped>` 末尾）：

```css
.fish-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-md); }
.fish-card { background: var(--surface); border-radius: var(--radius); padding: var(--space-lg); text-align: center; cursor: pointer; box-shadow: var(--shadow); }
.fish-card:active { transform: scale(0.97); }
.fish-icon { width: 48px; height: 48px; border-radius: 50%; background: var(--accent-light); color: var(--primary); display: inline-flex; align-items: center; justify-content: center; font-size: var(--text-lg); font-weight: 600; margin-bottom: var(--space-sm); }
.fish-name { font-size: var(--text-sm); color: var(--text); }

.wiki-cards { display: flex; flex-direction: column; gap: 1px; }
.wiki-entry { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-lg); background: var(--surface); cursor: pointer; }
.wiki-entry:active { background: var(--surface-hover); }
.wiki-icon { width: 44px; height: 44px; border-radius: var(--radius); background: var(--accent-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: var(--text-lg); font-weight: 600; flex-shrink: 0; }
.wiki-info { flex: 1; }
.wiki-name { font-size: var(--text-base); font-weight: 600; color: var(--text); }
.wiki-count { font-size: var(--text-xs); color: var(--text-muted); margin-top: 2px; }
```

- [ ] **Step 2: 验证前端构建**

Run: `cd frontend && npx vite build 2>&1 | tail -5`
Expected: `✓ built in X.XXs` 无错误

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/HomePage.vue
git commit -m "feat: redesign HomePage with 4 tabs (推荐/对象鱼/抛投课堂/知识)"
```

---

### Task 5: 前端 — 鱼种详情页

**Files:**
- Create: `frontend/src/pages/FishDetailPage.vue`

- [ ] **Step 1: 创建 FishDetailPage.vue**

```vue
<template>
  <div class="fish-detail" v-if="fish">
    <PageHeader :title="fish.name" :show-back="true" />
    <div class="fish-header" v-if="fish.cover_image">
      <img :src="fish.cover_image" class="fish-cover" />
    </div>
    <div class="fish-info">
      <h2>{{ fish.name }}</h2>
      <p class="desc" v-if="fish.description">{{ fish.description }}</p>
    </div>

    <div class="section" v-if="flies.length">
      <div class="section-title">推荐毛钩</div>
      <div class="flies-grid">
        <FeedCard v-for="f in flies" :key="f.id" :item="f" />
      </div>
    </div>

    <div class="section" v-if="contents.length">
      <div class="section-title">相关内容</div>
      <div class="feed-grid">
        <FeedCard v-for="c in contents" :key="c.id" :item="c" />
      </div>
    </div>

    <EmptyState v-if="!flies.length && !contents.length" icon="content" message="暂无相关内容" />
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getCategory, getCategoryContents, getFishFlies } from '../api/categories.js';
import FeedCard from '../components/FeedCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const fish = ref(null);
const flies = ref([]);
const contents = ref([]);

onMounted(async () => {
  const id = route.params.id;
  const [catRes, fliesRes, contRes] = await Promise.all([
    getCategory(id),
    getFishFlies(id),
    getCategoryContents(id),
  ]);
  fish.value = catRes.data.category;
  flies.value = fliesRes.data.flies;
  contents.value = contRes.data.contents;
});
</script>

<style scoped>
.fish-header { background: var(--surface); }
.fish-cover { width: 100%; max-height: 200px; object-fit: cover; }
.fish-info { background: var(--surface); padding: var(--space-lg); }
.fish-info h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); }
.desc { font-size: var(--text-sm); color: var(--text-secondary); margin-top: var(--space-sm); line-height: 1.5; }
.section { margin-top: var(--space-sm); }
.section-title { padding: var(--space-md) var(--page-padding); font-size: var(--text-sm); font-weight: 600; color: var(--text); background: var(--surface); border-bottom: 1px solid var(--border); }
.flies-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-sm); padding: var(--space-sm) var(--page-padding); }
.feed-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/FishDetailPage.vue
git commit -m "feat: add FishDetailPage with related flies and content"
```

---

### Task 6: 前端 — 知识子板块页

**Files:**
- Create: `frontend/src/pages/KnowledgePage.vue`

- [ ] **Step 1: 创建 KnowledgePage.vue**

```vue
<template>
  <div class="knowledge-page" v-if="category">
    <PageHeader :title="category.name" :show-back="true" />
    <div class="sub-tabs" v-if="category.children?.length">
      <button :class="{ active: !activeChild }" @click="activeChild = null">全部</button>
      <button v-for="c in category.children" :key="c.id" :class="{ active: activeChild === c.id }" @click="activeChild = c.id">{{ c.name }}</button>
    </div>
    <div class="feed-grid" v-if="contents.length">
      <FeedCard v-for="item in contents" :key="item.id" :item="item" />
    </div>
    <LoadingSkeleton v-if="loading" mode="card" :count="4" />
    <EmptyState v-if="!loading && !contents.length" icon="content" message="该分类暂无内容" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getCategory, getCategoryContents } from '../api/categories.js';
import FeedCard from '../components/FeedCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const category = ref(null);
const contents = ref([]);
const activeChild = ref(null);
const loading = ref(true);

async function loadData() {
  loading.value = true;
  const id = activeChild.value || route.params.id;
  const [catRes, contRes] = await Promise.all([
    category.value ? Promise.resolve() : getCategory(route.params.id),
    getCategoryContents(id),
  ]);
  if (catRes?.data) category.value = catRes.data.category;
  contents.value = contRes.data.contents;
  loading.value = false;
}

onMounted(loadData);
watch(activeChild, loadData);
</script>

<style scoped>
.sub-tabs { display: flex; gap: var(--space-sm); padding: var(--space-md) var(--page-padding); background: var(--surface); overflow-x: auto; white-space: nowrap; }
.sub-tabs button { padding: 6px var(--space-md); border: 1px solid var(--border); border-radius: 16px; background: none; font-size: var(--text-sm); color: var(--text-muted); cursor: pointer; flex-shrink: 0; }
.sub-tabs button.active { background: var(--primary); color: #fff; border-color: var(--primary); }
.feed-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/KnowledgePage.vue
git commit -m "feat: add KnowledgePage with sub-category tabs"
```

---

### Task 7: 前端 — 内容详情页面包屑

**Files:**
- Modify: `frontend/src/pages/ContentDetailPage.vue`

- [ ] **Step 1: 在 ContentDetailPage 的 template 中，`<div class="detail-page">` 开头、PageHeader 之后追加面包屑**

```html
<div class="breadcrumb" v-if="content.category_name">
  <span @click="$router.push('/')">知识</span>
  <span v-if="content.parent_category_name"> &gt; {{ content.parent_category_name }}</span>
  <span v-if="content.category_name"> &gt; {{ content.category_name }}</span>
</div>
```

- [ ] **Step 2: 追加面包屑样式**

```css
.breadcrumb { padding: var(--space-sm) var(--space-lg); background: var(--surface); font-size: var(--text-xs); color: var(--text-muted); border-bottom: 1px solid var(--border); }
.breadcrumb span { cursor: pointer; }
```

- [ ] **Step 3: 后端contents service的getContent函数返回时，JOIN category信息**

在 `backend/src/services/contents.js` 的 getContent SQL中追加 JOIN categories：

需要修改 getContent 的SQL查询，加入：
```sql
LEFT JOIN categories cat ON c.category_id = cat.id
LEFT JOIN categories pcat ON cat.parent_id = pcat.id
```

并在SELECT中追加 `cat.name as category_name, pcat.name as parent_category_name`。

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/ContentDetailPage.vue backend/src/services/contents.js
git commit -m "feat: add breadcrumb to content detail page with category names"
```

---

### Task 8: 构建验证 + 最终提交

- [ ] **Step 1: 前端构建验证**

Run: `cd frontend && npx vite build 2>&1 | tail -5`
Expected: `✓ built in X.XXs` 无错误

- [ ] **Step 2: 后端启动验证**

Run: `cd backend && timeout 5 node src/index.js 2>&1 || true`
Expected: Server running, 无错误

- [ ] **Step 3: 手动冒烟测试清单**

1. 打开首页 → 看到4个Tab
2. 点"对象鱼" → 看到鱼种网格
3. 点"翘嘴" → 进入鱼种详情页，看到推荐毛钩区域（暂无关联数据可显示空态）
4. 点"知识" → 看到3个板块入口
5. 点"绑制知识" → 看到二级分类标签 + 文章列表
6. 点进一篇文章 → 看到面包屑
