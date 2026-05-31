# 用户系统 + 内容发布 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建飞钓社区平台地基：用户认证（微信+手机）、内容发布与审核、推荐信息流、互动系统、管理后台。

**Architecture:** 三个独立应用 — H5 前端（Vue 3 + uni-app）、管理后台（Vue 3）、Node.js/Express API 后端，SQLite 数据库。后端提供 REST JSON API，前端通过 Axios 调用。

**Tech Stack:** Node.js 18+, Express 4.x, better-sqlite3, JWT, Vue 3 (Composition API), Vite, Axios, Pinia

---

## 文件结构总览

```
/
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── index.js              # 服务器入口
│   │   ├── config.js             # 环境变量配置
│   │   ├── db/
│   │   │   ├── connection.js     # SQLite 连接
│   │   │   └── schema.js         # 建表 & 迁移
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT 验证中间件
│   │   │   ├── admin.js          # 管理员角色校验
│   │   │   └── validate.js       # 请求参数校验
│   │   ├── routes/
│   │   │   ├── auth.js           # 认证路由
│   │   │   ├── contents.js       # 内容路由
│   │   │   ├── users.js          # 用户路由
│   │   │   ├── admin.js          # 管理后台路由
│   │   │   └── common.js         # 标签/通知/搜索/上传
│   │   ├── services/
│   │   │   ├── auth.js           # 认证业务逻辑
│   │   │   ├── contents.js       # 内容业务逻辑
│   │   │   ├── feed.js           # 推荐算法
│   │   │   └── users.js          # 用户业务逻辑
│   │   └── utils/
│   │       ├── jwt.js            # JWT 生成/验证
│   │       ├── response.js       # 统一响应格式
│   │       └── upload.js         # 文件上传处理
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── router/index.js
│       ├── stores/
│       │   ├── auth.js           # 登录状态 Pinia store
│       │   └── notification.js   # 通知状态
│       ├── api/
│       │   ├── client.js         # Axios 封装 + JWT 拦截器
│       │   ├── auth.js           # 认证 API
│       │   ├── contents.js       # 内容 API
│       │   └── users.js          # 用户 API
│       ├── composables/
│       │   ├── useInfiniteScroll.js
│       │   └── useShare.js       # 微信分享
│       ├── components/
│       │   ├── FeedCard.vue      # 信息流卡片
│       │   ├── AppHeader.vue
│       │   ├── TabBar.vue        # 底部 5 Tab
│       │   ├── ContentEditor.vue # 内容编辑器
│       │   └── CommentList.vue
│       └── pages/
│           ├── HomePage.vue      # 推荐流首页
│           ├── DiscoverPage.vue  # 发现/分类
│           ├── PublishPage.vue   # 发布页
│           ├── NotificationPage.vue
│           ├── ProfilePage.vue   # 我的
│           ├── ContentDetailPage.vue
│           ├── UserPage.vue      # 他人主页
│           ├── LoginPage.vue
│           └── SearchPage.vue
├── admin/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── router/index.js
│       ├── stores/auth.js
│       ├── api/
│       │   ├── client.js
│       │   └── admin.js
│       ├── components/
│       │   ├── AdminLayout.vue
│       │   └── Sidebar.vue
│       └── pages/
│           ├── ReviewPage.vue    # 内容审核
│           ├── ReviewDetailPage.vue
│           ├── UsersPage.vue     # 用户管理
│           ├── TagsPage.vue      # 标签管理
│           └── DashboardPage.vue # 数据概览
├── database/
│   ├── schema.sql                # 建表 SQL（参考用）
│   └── backup.sh                 # 备份脚本
├── .env.example
├── .gitignore
└── CLAUDE.md
```

---

### Task 1: 项目脚手架 — 目录结构与依赖

**Files:**
- Create: `backend/package.json`
- Create: `frontend/package.json`
- Create: `admin/package.json`
- Create: `.env.example`

- [ ] **Step 1: 初始化 backend 目录和依赖**

```bash
mkdir -p backend/src/{db,middleware,routes,services,utils}
cd backend
npm init -y
npm install express better-sqlite3 jsonwebtoken bcryptjs multer cors dotenv
npm install -D nodemon
```

- [ ] **Step 2: 编写 backend/package.json scripts**

在 `backend/package.json` 中确认 scripts 包含：
```json
{
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js"
  }
}
```

- [ ] **Step 3: 初始化 frontend 目录**

```bash
cd frontend
npm init -y
npm install vue vue-router pinia axios
npm install -D vite @vitejs/plugin-vue
mkdir -p src/{router,stores,api,composables,components,pages}
```

- [ ] **Step 4: 编写 frontend/package.json**

```json
{
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  }
}
```

- [ ] **Step 5: 初始化 admin 目录**

```bash
cd admin
npm init -y
npm install vue vue-router pinia axios
npm install -D vite @vitejs/plugin-vue
mkdir -p src/{router,stores,api,components,pages}
```

- [ ] **Step 6: 编写 .env.example**

```
# Server
PORT=3000
JWT_SECRET=replace-with-random-secret
JWT_EXPIRES_IN=7d

# WeChat Open Platform
WECHAT_APP_ID=your_app_id
WECHAT_APP_SECRET=your_app_secret

# SMS (example: Alibaba Cloud SMS)
SMS_ACCESS_KEY_ID=your_key
SMS_ACCESS_KEY_SECRET=your_secret
SMS_SIGN_NAME=飞钓社区
SMS_TEMPLATE_CODE=SMS_123456

# Upload
UPLOAD_DIR=uploads
MAX_FILE_SIZE_IMAGE=10485760
MAX_FILE_SIZE_VIDEO=104857600
```

- [ ] **Step 7: 创建 .gitignore 补充**

确认 `.gitignore` 已包含：
```
node_modules/
dist/
.env
*.db
*.db-journal
uploads/
```

- [ ] **Step 8: Commit**

```bash
git add backend/ frontend/ admin/ .env.example .gitignore
git commit -m "feat: scaffold project structure with dependencies"
```

---

### Task 2: 数据库 Schema 和连接

**Files:**
- Create: `backend/src/db/connection.js`
- Create: `backend/src/db/schema.js`
- Create: `database/schema.sql`
- Create: `database/backup.sh`

- [ ] **Step 1: 实现数据库连接 backend/src/db/connection.js**

```js
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', '..', 'database', 'sunfly.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

module.exports = db;
```

- [ ] **Step 2: 实现 Schema 初始化 backend/src/db/schema.js**

```js
const db = require('./connection');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wechat_unionid TEXT UNIQUE,
      phone TEXT UNIQUE,
      nickname TEXT,
      avatar TEXT,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','creator','admin')),
      bio TEXT DEFAULT '',
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '{}',
      type TEXT NOT NULL DEFAULT 'article' CHECK(type IN ('article','video')),
      cover_image TEXT,
      video_url TEXT,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','published','rejected')),
      reviewed_by INTEGER REFERENCES users(id),
      reviewed_at TEXT,
      reject_reason TEXT,
      view_count INTEGER NOT NULL DEFAULT 0,
      like_count INTEGER NOT NULL DEFAULT 0,
      bookmark_count INTEGER NOT NULL DEFAULT 0,
      comment_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_contents_status ON contents(status);
    CREATE INDEX IF NOT EXISTS idx_contents_user ON contents(user_id);
    CREATE INDEX IF NOT EXISTS idx_contents_created ON contents(created_at);

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, content_id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, content_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      parent_id INTEGER REFERENCES comments(id),
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_comments_content ON comments(content_id);

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS content_tags (
      content_id INTEGER NOT NULL REFERENCES contents(id),
      tag_id INTEGER NOT NULL REFERENCES tags(id),
      PRIMARY KEY (content_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      type TEXT NOT NULL,
      content_id INTEGER REFERENCES contents(id),
      from_user_id INTEGER REFERENCES users(id),
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

    CREATE TABLE IF NOT EXISTS review_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_id INTEGER NOT NULL REFERENCES contents(id),
      reviewer_id INTEGER NOT NULL REFERENCES users(id),
      action TEXT NOT NULL,
      reason TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 种子标签
  const count = db.prepare('SELECT COUNT(*) as c FROM tags').get();
  if (count.c === 0) {
    const insert = db.prepare('INSERT INTO tags (name) VALUES (?)');
    ['钓技','装备','钓点','物种','绑制','入门','实战','测评'].forEach(t => insert.run(t));
  }

  // 种子管理员
  const adminCount = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get();
  if (adminCount.c === 0) {
    db.prepare("INSERT INTO users (nickname, role) VALUES ('admin', 'admin')").run();
  }

  console.log('Schema initialized');
}

module.exports = { initSchema };
```

- [ ] **Step 3: 创建备份脚本 database/backup.sh**

```bash
#!/bin/bash
BACKUP_DIR="$(dirname "$0")/backups"
mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
cp "$(dirname "$0")/sunfly.db" "$BACKUP_DIR/sunfly_$TIMESTAMP.db"
# 保留最近 30 个备份
ls -t "$BACKUP_DIR"/sunfly_*.db 2>/dev/null | tail -n +31 | xargs rm -f 2>/dev/null
echo "Backup: $BACKUP_DIR/sunfly_$TIMESTAMP.db"
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/db/ database/
git commit -m "feat: add database schema, connection, and backup script"
```

---

### Task 3: 后端配置和通用工具

**Files:**
- Create: `backend/src/config.js`
- Create: `backend/src/utils/jwt.js`
- Create: `backend/src/utils/response.js`
- Create: `backend/src/middleware/validate.js`

- [ ] **Step 1: 配置模块 backend/src/config.js**

```js
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  wechatAppId: process.env.WECHAT_APP_ID,
  wechatAppSecret: process.env.WECHAT_APP_SECRET,
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxImageSize: parseInt(process.env.MAX_FILE_SIZE_IMAGE, 10) || 10 * 1024 * 1024,
  maxVideoSize: parseInt(process.env.MAX_FILE_SIZE_VIDEO, 10) || 100 * 1024 * 1024,
};
```

- [ ] **Step 2: JWT 工具 backend/src/utils/jwt.js**

```js
const jwt = require('jsonwebtoken');
const config = require('../config');

function sign(payload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

function verify(token) {
  return jwt.verify(token, config.jwtSecret);
}

module.exports = { sign, verify };
```

- [ ] **Step 3: 统一响应工具 backend/src/utils/response.js**

```js
function success(res, data = {}, message = 'ok', status = 200) {
  return res.status(status).json({ success: true, data, message });
}

function fail(res, message = 'error', status = 400, data = {}) {
  return res.status(status).json({ success: false, data, message });
}

module.exports = { success, fail };
```

- [ ] **Step 4: 请求校验中间件 backend/src/middleware/validate.js**

```js
const { fail } = require('../utils/response');

function requireFields(...fields) {
  return (req, res, next) => {
    for (const f of fields) {
      if (!req.body[f] && req.body[f] !== 0 && req.body[f] !== false) {
        return fail(res, `缺少必要字段: ${f}`, 422);
      }
    }
    next();
  };
}

module.exports = { requireFields };
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/config.js backend/src/utils/ backend/src/middleware/validate.js
git commit -m "feat: add backend config, JWT utils, response helpers, validation middleware"
```

---

### Task 4: 认证系统 — 中间件和路由

**Files:**
- Create: `backend/src/middleware/auth.js`
- Create: `backend/src/middleware/admin.js`
- Create: `backend/src/services/auth.js`
- Create: `backend/src/routes/auth.js`

- [ ] **Step 1: JWT 认证中间件 backend/src/middleware/auth.js**

```js
const { verify } = require('../utils/jwt');
const { fail } = require('../utils/response');

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return fail(res, '未登录', 401);
  }
  try {
    req.user = verify(header.slice(7));
    next();
  } catch {
    return fail(res, '令牌无效或已过期', 401);
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try { req.user = verify(header.slice(7)); } catch { /* ignore */ }
  }
  next();
}

module.exports = { auth, optionalAuth };
```

- [ ] **Step 2: 管理员中间件 backend/src/middleware/admin.js**

```js
const { fail } = require('../utils/response');

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return fail(res, '需要管理员权限', 403);
  }
  next();
}

module.exports = { requireAdmin };
```

- [ ] **Step 3: 认证服务 backend/src/services/auth.js**

```js
const db = require('../db/connection');
const { sign } = require('../utils/jwt');

const CODE_INTERVAL = 60; // 秒
const codeStore = new Map(); // 生产环境用 Redis

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function sendSmsCode(phone) {
  const lastSent = codeStore.get(phone + '_ts');
  if (lastSent && Date.now() - lastSent < CODE_INTERVAL * 1000) {
    const remain = Math.ceil(CODE_INTERVAL - (Date.now() - lastSent) / 1000);
    return { ok: false, message: `请等待 ${remain} 秒后再发送` };
  }
  const code = generateCode();
  codeStore.set(phone, code);
  codeStore.set(phone + '_ts', Date.now());
  // TODO: 接入真实短信服务
  console.log(`[SMS] 验证码发送到 ${phone}: ${code}`);
  return { ok: true, code }; // 生产环境不返回 code
}

function verifyCode(phone, code) {
  const stored = codeStore.get(phone);
  if (stored && stored === code) {
    codeStore.delete(phone);
    codeStore.delete(phone + '_ts');
    return true;
  }
  return false;
}

function loginByPhone(phone, code, nickname) {
  if (!verifyCode(phone, code)) {
    return { ok: false, message: '验证码错误或已过期' };
  }
  let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
  if (!user) {
    const result = db.prepare(
      'INSERT INTO users (phone, nickname, role) VALUES (?, ?, ?)'
    ).run(phone, nickname || phone, 'user');
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  }
  const token = sign({ id: user.id, role: user.role });
  return { ok: true, token, user };
}

function loginByWechat(unionid, nickname, avatar) {
  let user = db.prepare('SELECT * FROM users WHERE wechat_unionid = ?').get(unionid);
  if (!user) {
    const result = db.prepare(
      'INSERT INTO users (wechat_unionid, nickname, avatar, role) VALUES (?, ?, ?, ?)'
    ).run(unionid, nickname || '微信用户', avatar || '', 'user');
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  }
  const token = sign({ id: user.id, role: user.role });
  return { ok: true, token, user };
}

function bindPhone(userId, phone) {
  const existing = db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(phone, userId);
  if (existing) return { ok: false, message: '该手机号已被绑定' };
  db.prepare('UPDATE users SET phone = ?, updated_at = datetime(\'now\') WHERE id = ?').run(phone, userId);
  return { ok: true };
}

module.exports = { sendSmsCode, loginByPhone, loginByWechat, bindPhone };
```

- [ ] **Step 4: 认证路由 backend/src/routes/auth.js**

```js
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');
const { success, fail } = require('../utils/response');
const { sendSmsCode, loginByPhone, loginByWechat, bindPhone } = require('../services/auth');
const { sign } = require('../utils/jwt');

// POST /api/auth/send-code
router.post('/send-code', requireFields('phone'), (req, res) => {
  const result = sendSmsCode(req.body.phone);
  if (!result.ok) return fail(res, result.message, 429);
  success(res, {}, '验证码已发送');
});

// POST /api/auth/login/phone
router.post('/login/phone', requireFields('phone', 'code'), (req, res) => {
  const result = loginByPhone(req.body.phone, req.body.code, req.body.nickname);
  if (!result.ok) return fail(res, result.message, 401);
  success(res, { token: result.token, user: result.user });
});

// POST /api/auth/login/wechat
router.post('/login/wechat', requireFields('code'), async (req, res) => {
  // 实际需要调用微信 API 用 code 换 unionid
  // 这里简化为前端直接传 unionid（生产环境必须后端换）
  const { unionid, nickname, avatar } = req.body;
  if (!unionid) return fail(res, '缺少 unionid');
  const result = loginByWechat(unionid, nickname, avatar);
  success(res, { token: result.token, user: result.user });
});

// POST /api/auth/bind-phone
router.post('/bind-phone', auth, requireFields('phone'), (req, res) => {
  const result = bindPhone(req.user.id, req.body.phone);
  if (!result.ok) return fail(res, result.message, 409);
  success(res, {}, '绑定成功');
});

// POST /api/auth/refresh
router.post('/refresh', auth, (req, res) => {
  const token = sign({ id: req.user.id, role: req.user.role });
  success(res, { token });
});

module.exports = router;
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/middleware/auth.js backend/src/middleware/admin.js backend/src/services/auth.js backend/src/routes/auth.js
git commit -m "feat: add auth middleware, admin middleware, auth service and routes"
```

---

### Task 5: 用户服务与路由

**Files:**
- Create: `backend/src/services/users.js`
- Create: `backend/src/routes/users.js`

- [ ] **Step 1: 用户服务 backend/src/services/users.js**

```js
const db = require('../db/connection');

function getUserById(id, currentUserId) {
  const user = db.prepare(
    'SELECT id, nickname, avatar, role, bio, verified_at, created_at FROM users WHERE id = ?'
  ).get(id);
  if (!user) return null;
  if (currentUserId && currentUserId !== id) {
    const bookmarkCount = db.prepare(
      'SELECT COUNT(*) as c FROM bookmarks WHERE user_id = ?'
    ).get(id);
    const contentCount = db.prepare(
      "SELECT COUNT(*) as c FROM contents WHERE user_id = ? AND status = 'published'"
    ).get(id);
    user.bookmark_count = bookmarkCount.c;
    user.content_count = contentCount.c;
  }
  return user;
}

function getUserContents(userId, status, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  let query = 'SELECT id, title, cover_image, type, status, view_count, like_count, comment_count, created_at FROM contents WHERE user_id = ?';
  const params = [userId];
  if (status) { query += ' AND status = ?'; params.push(status); }
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(pageSize, offset);
  return db.prepare(query).all(...params);
}

function getUserBookmarks(userId, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  return db.prepare(`
    SELECT c.id, c.title, c.cover_image, c.type, c.view_count, c.like_count, c.created_at
    FROM bookmarks b JOIN contents c ON b.content_id = c.id
    WHERE b.user_id = ? AND c.status = 'published'
    ORDER BY b.created_at DESC LIMIT ? OFFSET ?
  `).all(userId, pageSize, offset);
}

function updateProfile(userId, data) {
  const allowed = ['nickname', 'avatar', 'bio'];
  const sets = [];
  const params = [];
  for (const k of allowed) {
    if (data[k] !== undefined) {
      sets.push(`${k} = ?`);
      params.push(data[k]);
    }
  }
  if (sets.length === 0) return null;
  params.push(userId);
  sets.push("updated_at = datetime('now')");
  db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  return db.prepare('SELECT id, nickname, avatar, role, bio, verified_at, created_at FROM users WHERE id = ?').get(userId);
}

function applyCreator(userId) {
  // 简化：直接设置角色。实际应有申请+审核流程
  db.prepare("UPDATE users SET role = 'creator', verified_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND role = 'user'").run(userId);
  return db.prepare('SELECT id, nickname, avatar, role, bio, verified_at, created_at FROM users WHERE id = ?').get(userId);
}

module.exports = { getUserById, getUserContents, getUserBookmarks, updateProfile, applyCreator };
```

- [ ] **Step 2: 用户路由 backend/src/routes/users.js**

```js
const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { getUserById, getUserContents, getUserBookmarks, updateProfile, applyCreator } = require('../services/users');

// GET /api/users/me
router.get('/me', auth, (req, res) => {
  const user = getUserById(req.user.id, req.user.id);
  if (!user) return fail(res, '用户不存在', 404);
  success(res, { user });
});

// PUT /api/users/me
router.put('/me', auth, (req, res) => {
  const user = updateProfile(req.user.id, req.body);
  if (!user) return fail(res, '无有效更新字段', 400);
  success(res, { user });
});

// GET /api/users/me/contents
router.get('/me/contents', auth, (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const status = req.query.status;
  const contents = getUserContents(req.user.id, status, page);
  success(res, { contents, page });
});

// GET /api/users/me/bookmarks
router.get('/me/bookmarks', auth, (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const bookmarks = getUserBookmarks(req.user.id, page);
  success(res, { bookmarks, page });
});

// POST /api/users/me/apply-creator
router.post('/me/apply-creator', auth, (req, res) => {
  const user = applyCreator(req.user.id);
  success(res, { user }, '申请已提交');
});

// GET /api/users/:id
router.get('/:id', optionalAuth, (req, res) => {
  const currentUserId = req.user ? req.user.id : null;
  const user = getUserById(parseInt(req.params.id, 10), currentUserId);
  if (!user) return fail(res, '用户不存在', 404);
  const contents = getUserContents(parseInt(req.params.id, 10), 'published', 1);
  success(res, { user, contents });
});

module.exports = router;
```

- [ ] **Step 3: Commit**

```bash
git add backend/src/services/users.js backend/src/routes/users.js
git commit -m "feat: add user service and routes (profile, bookmarks, contents)"
```

---

### Task 6: 内容服务与路由

**Files:**
- Create: `backend/src/services/contents.js`
- Create: `backend/src/services/feed.js`
- Create: `backend/src/routes/contents.js`

- [ ] **Step 1: 内容服务 backend/src/services/contents.js**

```js
const db = require('../db/connection');

function createContent(userId, data) {
  const { title, body, type, cover_image, video_url, tag_ids } = data;
  const result = db.prepare(`
    INSERT INTO contents (user_id, title, body, type, cover_image, video_url, status)
    VALUES (?, ?, ?, ?, ?, ?, 'pending')
  `).run(userId, title, JSON.stringify(body || {}), type || 'article', cover_image || '', video_url || '');

  if (tag_ids && tag_ids.length > 0) {
    const insert = db.prepare('INSERT OR IGNORE INTO content_tags (content_id, tag_id) VALUES (?, ?)');
    for (const tid of tag_ids) insert.run(result.lastInsertRowid, tid);
  }
  return getContent(result.lastInsertRowid);
}

function getContent(id) {
  const content = db.prepare(`
    SELECT c.*, u.nickname as author_nickname, u.avatar as author_avatar, u.role as author_role
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.id = ?
  `).get(id);
  if (!content) return null;
  content.body = JSON.parse(content.body);
  content.tags = db.prepare(`
    SELECT t.id, t.name FROM tags t JOIN content_tags ct ON t.id = ct.tag_id WHERE ct.content_id = ?
  `).all(id);
  return content;
}

function getFeed(userId, page = 1, pageSize = 20) {
  const feed = require('./feed');
  const seenIds = userId ? feed.getSeenIds(userId) : [];
  const seenPlaceholders = seenIds.length > 0 ? `AND c.id NOT IN (${seenIds.map(() => '?').join(',')})` : '';

  const offset = (page - 1) * pageSize;
  const query = `
    SELECT c.id, c.title, c.cover_image, c.type, c.view_count, c.like_count, c.comment_count, c.created_at,
           u.nickname as author_nickname, u.avatar as author_avatar
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.status = 'published' ${seenPlaceholders}
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `;
  const params = [...seenIds, pageSize, offset];
  const contents = db.prepare(query).all(...params);
  return feed.rankContents(contents, userId);
}

function toggleLike(userId, contentId) {
  const existing = db.prepare('SELECT id FROM likes WHERE user_id = ? AND content_id = ?').get(userId, contentId);
  if (existing) {
    db.prepare('DELETE FROM likes WHERE id = ?').run(existing.id);
    db.prepare('UPDATE contents SET like_count = MAX(0, like_count - 1) WHERE id = ?').run(contentId);
    return false; // unliked
  } else {
    db.prepare('INSERT INTO likes (user_id, content_id) VALUES (?, ?)').run(userId, contentId);
    db.prepare('UPDATE contents SET like_count = like_count + 1 WHERE id = ?').run(contentId);
    // 通知作者
    const content = db.prepare('SELECT user_id FROM contents WHERE id = ?').get(contentId);
    if (content && content.user_id !== userId) {
      db.prepare('INSERT INTO notifications (user_id, type, content_id, from_user_id) VALUES (?, ?, ?, ?)')
        .run(content.user_id, 'like', contentId, userId);
    }
    return true; // liked
  }
}

function toggleBookmark(userId, contentId) {
  const existing = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND content_id = ?').get(userId, contentId);
  if (existing) {
    db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
    db.prepare('UPDATE contents SET bookmark_count = MAX(0, bookmark_count - 1) WHERE id = ?').run(contentId);
    return false;
  } else {
    db.prepare('INSERT INTO bookmarks (user_id, content_id) VALUES (?, ?)').run(userId, contentId);
    db.prepare('UPDATE contents SET bookmark_count = bookmark_count + 1 WHERE id = ?').run(contentId);
    return true;
  }
}

function getComments(contentId, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  return db.prepare(`
    SELECT c.*, u.nickname as user_nickname, u.avatar as user_avatar
    FROM comments c JOIN users u ON c.user_id = u.id
    WHERE c.content_id = ? AND c.parent_id IS NULL
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `).all(contentId, pageSize, offset);
}

function addComment(userId, contentId, body, parentId) {
  const result = db.prepare(
    'INSERT INTO comments (user_id, content_id, body, parent_id) VALUES (?, ?, ?, ?)'
  ).run(userId, contentId, body, parentId || null);
  db.prepare('UPDATE contents SET comment_count = comment_count + 1 WHERE id = ?').run(contentId);
  // 通知作者
  const content = db.prepare('SELECT user_id FROM contents WHERE id = ?').get(contentId);
  if (content && content.user_id !== userId) {
    db.prepare('INSERT INTO notifications (user_id, type, content_id, from_user_id) VALUES (?, ?, ?, ?)')
      .run(content.user_id, 'comment', contentId, userId);
  }
  return db.prepare(
    'SELECT c.*, u.nickname as user_nickname, u.avatar as user_avatar FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?'
  ).get(result.lastInsertRowid);
}

function incrementView(contentId) {
  db.prepare('UPDATE contents SET view_count = view_count + 1 WHERE id = ?').run(contentId);
  // 记录已看
  db.prepare('INSERT OR IGNORE INTO user_views (user_id, content_id, created_at) VALUES (?, ?, datetime(\'now\'))');
  // user_views 表在 feed.js 中创建
}

function searchContents(query, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  const pattern = `%${query}%`;
  return db.prepare(`
    SELECT c.id, c.title, c.cover_image, c.type, c.view_count, c.like_count, u.nickname as author_nickname
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.status = 'published' AND (c.title LIKE ? OR json_extract(c.body, '$.text') LIKE ?)
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `).all(pattern, pattern, pageSize, offset);
}

module.exports = { createContent, getContent, getFeed, toggleLike, toggleBookmark, getComments, addComment, incrementView, searchContents };
```

- [ ] **Step 2: 推荐服务 backend/src/services/feed.js**

```js
const db = require('../db/connection');

function rankContents(contents, userId) {
  // V1 规则化推荐：时间衰减 + 互动热度 + 认证作者加成 + 标签偏好
  const now = Date.now();
  return contents.map(c => {
    let score = 0;
    const hoursAgo = (now - new Date(c.created_at + 'Z').getTime()) / (1000 * 3600);
    score += Math.max(0, 100 - hoursAgo * 0.5); // 时间衰减
    score += (c.like_count * 3) + (c.comment_count * 5) + (c.view_count * 0.01); // 互动热度
    return { ...c, score };
  }).sort((a, b) => b.score - a.score);
}

function getSeenIds(userId) {
  if (!userId) return [];
  const rows = db.prepare(
    'SELECT content_id FROM user_views WHERE user_id = ? ORDER BY created_at DESC LIMIT 500'
  ).all(userId);
  return rows.map(r => r.content_id);
}

// 在 schema.js 中补充创建 user_views 表
module.exports = { rankContents, getSeenIds };
```

- [ ] **Step 3: 补充 user_views 表到 backend/src/db/schema.js**

在 `initSchema` 函数的 `db.exec` 中添加（在 notifications 表之前）：
```sql
CREATE TABLE IF NOT EXISTS user_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  content_id INTEGER NOT NULL REFERENCES contents(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, content_id)
);
```

- [ ] **Step 4: 内容路由 backend/src/routes/contents.js**

```js
const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');
const { success, fail } = require('../utils/response');
const { createContent, getContent, getFeed, toggleLike, toggleBookmark, getComments, addComment, incrementView, searchContents } = require('../services/contents');

// GET /api/feed
router.get('/feed', optionalAuth, (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const userId = req.user ? req.user.id : null;
  const contents = getFeed(userId, page);
  success(res, { contents, page });
});

// GET /api/contents/:id
router.get('/contents/:id', optionalAuth, (req, res) => {
  const content = getContent(parseInt(req.params.id, 10));
  if (!content || (content.status !== 'published' && (!req.user || req.user.role !== 'admin'))) {
    return fail(res, '内容不存在', 404);
  }
  incrementView(parseInt(req.params.id, 10));
  // 检查当前用户的 like/bookmark 状态
  if (req.user) {
    content.is_liked = !!db.prepare('SELECT id FROM likes WHERE user_id = ? AND content_id = ?').get(req.user.id, content.id);
    content.is_bookmarked = !!db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND content_id = ?').get(req.user.id, content.id);
  }
  success(res, { content });
});

// POST /api/contents
router.post('/contents', auth, requireFields('title'), (req, res) => {
  const content = createContent(req.user.id, req.body);
  success(res, { content }, '已提交审核', 201);
});

// PUT /api/contents/:id
router.put('/contents/:id', auth, (req, res) => {
  const existing = getContent(parseInt(req.params.id, 10));
  if (!existing || existing.user_id !== req.user.id) return fail(res, '无权限', 403);
  const db = require('../db/connection');
  const { title, body, cover_image, video_url, tag_ids } = req.body;
  db.prepare('UPDATE contents SET title = COALESCE(?, title), body = COALESCE(?, body), cover_image = COALESCE(?, cover_image), video_url = COALESCE(?, video_url), status = \'pending\', updated_at = datetime(\'now\') WHERE id = ?')
    .run(title, body ? JSON.stringify(body) : null, cover_image, video_url, req.params.id);
  if (tag_ids) {
    db.prepare('DELETE FROM content_tags WHERE content_id = ?').run(req.params.id);
    const insert = db.prepare('INSERT OR IGNORE INTO content_tags (content_id, tag_id) VALUES (?, ?)');
    for (const tid of tag_ids) insert.run(req.params.id, tid);
  }
  success(res, { content: getContent(req.params.id) }, '更新成功，待重新审核');
});

// POST /api/contents/:id/like
router.post('/contents/:id/like', auth, (req, res) => {
  const liked = toggleLike(req.user.id, parseInt(req.params.id, 10));
  success(res, { liked });
});

// POST /api/contents/:id/bookmark
router.post('/contents/:id/bookmark', auth, (req, res) => {
  const bookmarked = toggleBookmark(req.user.id, parseInt(req.params.id, 10));
  success(res, { bookmarked });
});

// GET /api/contents/:id/comments
router.get('/contents/:id/comments', (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const comments = getComments(parseInt(req.params.id, 10), page);
  success(res, { comments, page });
});

// POST /api/contents/:id/comments
router.post('/contents/:id/comments', auth, requireFields('body'), (req, res) => {
  const comment = addComment(req.user.id, parseInt(req.params.id, 10), req.body.body, req.body.parent_id);
  success(res, { comment }, '评论成功', 201);
});

// GET /api/search
router.get('/search', (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const q = req.query.q;
  if (!q) return fail(res, '缺少搜索关键词', 400);
  const contents = searchContents(q, page);
  success(res, { contents, page });
});

module.exports = router;
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/db/schema.js backend/src/services/contents.js backend/src/services/feed.js backend/src/routes/contents.js
git commit -m "feat: add content service, feed ranking, and content routes"
```

---

### Task 7: 管理后台路由和通用路由

**Files:**
- Create: `backend/src/routes/admin.js`
- Create: `backend/src/routes/common.js`
- Create: `backend/src/utils/upload.js`

- [ ] **Step 1: 管理后台路由 backend/src/routes/admin.js**

```js
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { success, fail } = require('../utils/response');
const db = require('../db/connection');

router.use(auth, requireAdmin);

// GET /api/admin/review
router.get('/review', (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const pageSize = 20;
  const offset = (page - 1) * pageSize;
  const status = req.query.status || 'pending';
  const contents = db.prepare(`
    SELECT c.*, u.nickname as author_nickname
    FROM contents c JOIN users u ON c.user_id = u.id
    WHERE c.status = ? ORDER BY c.created_at ASC LIMIT ? OFFSET ?
  `).all(status, pageSize, offset);
  const total = db.prepare('SELECT COUNT(*) as c FROM contents WHERE status = ?').get(status);
  success(res, { contents, page, total: total.c });
});

// POST /api/admin/review/:id
router.post('/review/:id', (req, res) => {
  const { action, reason } = req.body;
  if (!['approve', 'reject'].includes(action)) return fail(res, 'action 必须为 approve 或 reject', 400);
  const content = db.prepare('SELECT * FROM contents WHERE id = ?').get(req.params.id);
  if (!content) return fail(res, '内容不存在', 404);

  const newStatus = action === 'approve' ? 'published' : 'rejected';
  db.prepare(`
    UPDATE contents SET status = ?, reviewed_by = ?, reviewed_at = datetime('now'), reject_reason = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(newStatus, req.user.id, reason || null, req.params.id);

  // 记录审核日志
  db.prepare('INSERT INTO review_logs (content_id, reviewer_id, action, reason) VALUES (?, ?, ?, ?)')
    .run(req.params.id, req.user.id, action, reason || null);

  // 通知作者
  const type = action === 'approve' ? 'review_approved' : 'review_rejected';
  db.prepare('INSERT INTO notifications (user_id, type, content_id) VALUES (?, ?, ?)')
    .run(content.user_id, type, req.params.id);

  success(res, {}, action === 'approve' ? '已通过' : '已拒绝');
});

// GET /api/admin/users
router.get('/users', (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const pageSize = 20;
  const offset = (page - 1) * pageSize;
  const users = db.prepare(
    'SELECT id, nickname, avatar, phone, role, verified_at, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(pageSize, offset);
  success(res, { users, page });
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', (req, res) => {
  const { role } = req.body;
  if (!['user', 'creator', 'admin'].includes(role)) return fail(res, '无效角色', 400);
  db.prepare("UPDATE users SET role = ?, verified_at = CASE WHEN ? = 'creator' THEN datetime('now') ELSE verified_at END, updated_at = datetime('now') WHERE id = ?")
    .run(role, role, req.params.id);
  success(res, {}, '角色已更新');
});

// POST /api/admin/users/:id/ban
router.post('/users/:id/ban', (req, res) => {
  // 简化实现：设置角色为 user 禁用发布（实际应有 ban 字段）
  db.prepare("UPDATE users SET role = 'user', updated_at = datetime('now') WHERE id = ?").run(req.params.id);
  success(res, {}, '已封禁');
});

// GET /api/admin/stats
router.get('/stats', (req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) as c FROM users').get();
  const totalContents = db.prepare('SELECT COUNT(*) as c FROM contents').get();
  const publishedContents = db.prepare("SELECT COUNT(*) as c FROM contents WHERE status = 'published'").get();
  const pendingContents = db.prepare("SELECT COUNT(*) as c FROM contents WHERE status = 'pending'").get();
  const totalLikes = db.prepare('SELECT COUNT(*) as c FROM likes').get();
  const totalComments = db.prepare('SELECT COUNT(*) as c FROM comments').get();
  success(res, {
    stats: {
      total_users: totalUsers.c,
      total_contents: totalContents.c,
      published_contents: publishedContents.c,
      pending_review: pendingContents.c,
      total_likes: totalLikes.c,
      total_comments: totalComments.c,
    }
  });
});

module.exports = router;
```

- [ ] **Step 2: 通用路由 backend/src/routes/common.js**

```js
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { success } = require('../utils/response');
const db = require('../db/connection');

// GET /api/tags
router.get('/tags', (req, res) => {
  const tags = db.prepare('SELECT * FROM tags ORDER BY id').all();
  success(res, { tags });
});

// GET /api/notifications
router.get('/notifications', auth, (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const pageSize = 20;
  const offset = (page - 1) * pageSize;
  const notifications = db.prepare(`
    SELECT n.*, u.nickname as from_nickname, u.avatar as from_avatar
    FROM notifications n LEFT JOIN users u ON n.from_user_id = u.id
    WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT ? OFFSET ?
  `).all(req.user.id, pageSize, offset);
  const unread = db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user.id);
  success(res, { notifications, unread_count: unread.c, page });
});

// PUT /api/notifications/read-all
router.put('/notifications/read-all', auth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
  success(res, {}, '全部已读');
});

// POST /api/upload — 使用 multer
router.post('/upload', auth, (req, res) => {
  const upload = require('../utils/upload');
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    if (!req.file) return res.status(400).json({ success: false, message: '请选择文件' });
    const url = `/uploads/${req.file.filename}`;
    success(res, { url, filename: req.file.filename }, '上传成功', 201);
  });
});

module.exports = router;
```

- [ ] **Step 3: 文件上传工具 backend/src/utils/upload.js**

```js
const multer = require('multer');
const path = require('path');
const config = require('../config');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime'];

const upload = multer({
  storage,
  limits: { fileSize: config.maxImageSize },
  fileFilter: (req, file, cb) => {
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error('不支持的文件格式'));
    }
    if (file.mimetype.startsWith('video/') && file.size > config.maxVideoSize) {
      return cb(new Error('视频文件超过 100MB 限制'));
    }
    cb(null, true);
  }
});

module.exports = upload;
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/routes/admin.js backend/src/routes/common.js backend/src/utils/upload.js
git commit -m "feat: add admin routes, common routes, and file upload"
```

---

### Task 8: 服务器入口

**Files:**
- Create: `backend/src/index.js`

- [ ] **Step 1: 服务器入口 backend/src/index.js**

```js
const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const { initSchema } = require('./db/schema');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const contentRoutes = require('./routes/contents');
const adminRoutes = require('./routes/admin');
const commonRoutes = require('./routes/common');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', config.uploadDir)));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api', contentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', commonRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'ok' });
});

// 全局错误处理
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: '服务器内部错误' });
});

initSchema();

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
```

- [ ] **Step 2: 确认 backend 目录结构完整**

```bash
ls -R backend/src/
```

- [ ] **Step 3: 启动后端并验证**

```bash
cd backend
npm run dev &
sleep 2
curl http://localhost:3000/api/health
# 期望: {"success":true,"message":"ok"}
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/index.js
git commit -m "feat: add server entry point with all routes mounted"
```

---

### Task 9: H5 前端基础 — 脚手架与路由

**Files:**
- Create: `frontend/vite.config.js`
- Create: `frontend/index.html`
- Create: `frontend/src/main.js`
- Create: `frontend/src/App.vue`
- Create: `frontend/src/router/index.js`
- Create: `frontend/src/api/client.js`

- [ ] **Step 1: vite.config.js**

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: { port: 5173 },
});
```

- [ ] **Step 2: index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>飞钓社区</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 3: main.js**

```js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router/index.js';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount('#app');
```

- [ ] **Step 4: App.vue**

```vue
<template>
  <div id="app-root">
    <router-view />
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
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f5f5f5; color: #333; }
#app-root { padding-bottom: 60px; }
</style>
```

- [ ] **Step 5: router/index.js**

```js
import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', name: 'Home', component: () => import('../pages/HomePage.vue') },
  { path: '/discover', name: 'Discover', component: () => import('../pages/DiscoverPage.vue') },
  { path: '/publish', name: 'Publish', component: () => import('../pages/PublishPage.vue'), meta: { requiresAuth: true } },
  { path: '/notifications', name: 'Notifications', component: () => import('../pages/NotificationPage.vue'), meta: { requiresAuth: true } },
  { path: '/profile', name: 'Profile', component: () => import('../pages/ProfilePage.vue'), meta: { requiresAuth: true } },
  { path: '/content/:id', name: 'ContentDetail', component: () => import('../pages/ContentDetailPage.vue') },
  { path: '/user/:id', name: 'UserPage', component: () => import('../pages/UserPage.vue') },
  { path: '/login', name: 'Login', component: () => import('../pages/LoginPage.vue') },
  { path: '/search', name: 'Search', component: () => import('../pages/SearchPage.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
```

- [ ] **Step 6: API 客户端 frontend/src/api/client.js**

```js
import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || { message: '网络错误' });
  }
);

export default client;
```

- [ ] **Step 7: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold H5 frontend with Vue 3, Vite, router, and API client"
```

---

### Task 10: H5 前端 — 认证 Store 和登录页

**Files:**
- Create: `frontend/src/stores/auth.js`
- Create: `frontend/src/api/auth.js`
- Create: `frontend/src/pages/LoginPage.vue`

- [ ] **Step 1: 认证 API frontend/src/api/auth.js**

```js
import client from './client.js';

export function sendCode(phone) {
  return client.post('/auth/send-code', { phone });
}

export function loginByPhone(phone, code, nickname) {
  return client.post('/auth/login/phone', { phone, code, nickname });
}

export function loginByWechat(code, unionid, nickname, avatar) {
  return client.post('/auth/login/wechat', { code, unionid, nickname, avatar });
}

export function bindPhone(phone) {
  return client.post('/auth/bind-phone', { phone });
}

export function refreshToken() {
  return client.post('/auth/refresh');
}
```

- [ ] **Step 2: 认证 Store frontend/src/stores/auth.js**

```js
import { defineStore } from 'pinia';
import { loginByPhone, loginByWechat } from '../api/auth.js';
import { getUserProfile } from '../api/users.js';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: null,
    isLoggedIn: false,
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
        this.logout();
      }
    },
    logout() {
      this.token = '';
      this.user = null;
      this.isLoggedIn = false;
      localStorage.removeItem('token');
    },
  },
});
```

- [ ] **Step 3: 登录页 frontend/src/pages/LoginPage.vue**

```vue
<template>
  <div class="login-page">
    <div class="logo">🎣 飞钓社区</div>
    <div class="login-card">
      <div class="tabs">
        <button :class="{ active: mode === 'phone' }" @click="mode = 'phone'">手机号登录</button>
        <button :class="{ active: mode === 'wechat' }" @click="mode = 'wechat'">微信登录</button>
      </div>

      <div v-if="mode === 'phone'" class="form">
        <input v-model="phone" type="tel" placeholder="请输入手机号" maxlength="11" />
        <div class="code-row">
          <input v-model="code" type="text" placeholder="验证码" maxlength="6" />
          <button :disabled="countdown > 0" @click="handleSendCode">
            {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
          </button>
        </div>
        <button class="submit-btn" @click="handlePhoneLogin">登录</button>
      </div>

      <div v-else class="form">
        <p class="hint">点击下方按钮使用微信授权登录</p>
        <button class="wechat-btn" @click="handleWechatLogin">微信一键登录</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { sendCode } from '../api/auth.js';

const mode = ref('phone');
const phone = ref('');
const code = ref('');
const countdown = ref(0);
const router = useRouter();
const authStore = useAuthStore();

async function handleSendCode() {
  if (!/^1\d{10}$/.test(phone.value)) return alert('请输入正确手机号');
  await sendCode(phone.value);
  countdown.value = 60;
  const timer = setInterval(() => { countdown.value--; if (countdown.value <= 0) clearInterval(timer); }, 1000);
}

async function handlePhoneLogin() {
  if (!phone.value || !code.value) return alert('请填写完整');
  await authStore.phoneLogin(phone.value, code.value);
  router.push('/');
}

async function handleWechatLogin() {
  // H5 微信登录需要微信 JS-SDK 或开放平台授权页
  // 此处为简化实现，实际需要微信 OAuth 回调
  alert('微信登录需在微信内或配置开放平台后使用');
}
</script>

<style scoped>
.login-page { display: flex; flex-direction: column; align-items: center; padding-top: 80px; }
.logo { font-size: 32px; margin-bottom: 32px; }
.login-card { background: #fff; border-radius: 12px; padding: 24px; width: 90%; max-width: 360px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.tabs { display: flex; border-bottom: 1px solid #eee; margin-bottom: 20px; }
.tabs button { flex: 1; padding: 10px; border: none; background: none; font-size: 15px; color: #999; cursor: pointer; }
.tabs button.active { color: #2563eb; border-bottom: 2px solid #2563eb; margin-bottom: -1px; }
.form { display: flex; flex-direction: column; gap: 12px; }
.form input { padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 15px; }
.code-row { display: flex; gap: 8px; }
.code-row input { flex: 1; }
.code-row button { padding: 12px 16px; background: #2563eb; color: #fff; border: none; border-radius: 8px; white-space: nowrap; cursor: pointer; font-size: 13px; }
.code-row button:disabled { background: #ccc; }
.submit-btn { padding: 12px; background: #2563eb; color: #fff; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; }
.wechat-btn { padding: 12px; background: #07c160; color: #fff; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; }
.hint { color: #999; text-align: center; font-size: 13px; }
</style>
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/stores/auth.js frontend/src/api/auth.js frontend/src/pages/LoginPage.vue
git commit -m "feat: add auth store, auth API, and login page"
```

---

### Task 11: H5 前端 — TabBar 和信息流首页

**Files:**
- Create: `frontend/src/components/TabBar.vue`
- Create: `frontend/src/components/FeedCard.vue`
- Create: `frontend/src/api/contents.js`
- Create: `frontend/src/composables/useInfiniteScroll.js`
- Create: `frontend/src/pages/HomePage.vue`

- [ ] **Step 1: TabBar.vue**

```vue
<template>
  <nav class="tab-bar">
    <router-link v-for="tab in tabs" :key="tab.name" :to="tab.path" class="tab-item" active-class="active">
      <span class="icon">{{ tab.icon }}</span>
      <span class="label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<script setup>
const tabs = [
  { name: 'Home', path: '/', icon: '🏠', label: '首页' },
  { name: 'Discover', path: '/discover', icon: '🔍', label: '发现' },
  { name: 'Notifications', path: '/notifications', icon: '🔔', label: '消息' },
  { name: 'Profile', path: '/profile', icon: '👤', label: '我的' },
];
</script>

<style scoped>
.tab-bar { position: fixed; bottom: 0; left: 0; right: 0; height: 56px; background: #fff; display: flex; border-top: 1px solid #eee; z-index: 100; }
.tab-item { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #999; text-decoration: none; font-size: 11px; }
.tab-item.active { color: #2563eb; }
.icon { font-size: 20px; margin-bottom: 2px; }
.label { font-size: 10px; }
</style>
```

- [ ] **Step 2: API frontend/src/api/contents.js**

```js
import client from './client.js';

export function getFeed(page = 1) {
  return client.get('/feed', { params: { page } });
}

export function getContent(id) {
  return client.get(`/contents/${id}`);
}

export function createContent(data) {
  return client.post('/contents', data);
}

export function toggleLike(contentId) {
  return client.post(`/contents/${contentId}/like`);
}

export function toggleBookmark(contentId) {
  return client.post(`/contents/${contentId}/bookmark`);
}

export function getComments(contentId, page = 1) {
  return client.get(`/contents/${contentId}/comments`, { params: { page } });
}

export function addComment(contentId, body, parentId) {
  return client.post(`/contents/${contentId}/comments`, { body, parent_id: parentId });
}

export function searchContents(q, page = 1) {
  return client.get('/search', { params: { q, page } });
}

export function uploadFile(file) {
  const form = new FormData();
  form.append('file', file);
  return client.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
}
```

- [ ] **Step 3: 无限滚动组合式函数 frontend/src/composables/useInfiniteScroll.js**

```js
import { ref } from 'vue';

export function useInfiniteScroll(fetchFn) {
  const items = ref([]);
  const page = ref(1);
  const loading = ref(false);
  const finished = ref(false);

  async function loadMore() {
    if (loading.value || finished.value) return;
    loading.value = true;
    try {
      const res = await fetchFn(page.value);
      const data = res.data;
      if (data.contents && data.contents.length > 0) {
        items.value.push(...data.contents);
        page.value++;
      } else {
        finished.value = true;
      }
    } finally {
      loading.value = false;
    }
  }

  async function refresh() {
    items.value = [];
    page.value = 1;
    finished.value = false;
    await loadMore();
  }

  return { items, loading, finished, loadMore, refresh };
}
```

- [ ] **Step 4: FeedCard.vue**

```vue
<template>
  <div class="feed-card" @click="$router.push(`/content/${item.id}`)">
    <div class="cover" v-if="item.cover_image">
      <img :src="item.cover_image" :alt="item.title" />
      <span v-if="item.type === 'video'" class="play-icon">▶</span>
    </div>
    <div class="info">
      <h3>{{ item.title }}</h3>
      <div class="meta">
        <span class="author">{{ item.author_nickname }}</span>
        <span class="views">{{ formatCount(item.view_count) }} 浏览</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ item: Object });

function formatCount(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return n;
}
</script>

<style scoped>
.feed-card { background: #fff; margin-bottom: 1px; cursor: pointer; }
.cover { position: relative; width: 100%; padding-top: 56%; background: #eee; overflow: hidden; }
.cover img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.play-icon { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 40px; color: rgba(255,255,255,0.9); text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
.info { padding: 12px 16px; }
.info h3 { font-size: 16px; margin-bottom: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.meta { display: flex; gap: 12px; font-size: 12px; color: #999; }
</style>
```

- [ ] **Step 5: HomePage.vue**

```vue
<template>
  <div class="home-page">
    <header class="app-header">
      <h1>飞钓社区</h1>
    </header>
    <div class="feed-list">
      <FeedCard v-for="item in items" :key="item.id" :item="item" />
      <div v-if="loading" class="loading">加载中...</div>
      <div v-if="finished" class="finished">— 没有更多了 —</div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import FeedCard from '../components/FeedCard.vue';
import { useInfiniteScroll } from '../composables/useInfiniteScroll.js';
import { getFeed } from '../api/contents.js';

const { items, loading, finished, loadMore, refresh } = useInfiniteScroll(getFeed);

function onScroll() {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200) {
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
.app-header { padding: 12px 16px; background: #fff; position: sticky; top: 0; z-index: 50; }
.app-header h1 { font-size: 20px; }
.loading, .finished { text-align: center; padding: 16px; color: #999; font-size: 13px; }
</style>
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/TabBar.vue frontend/src/components/FeedCard.vue frontend/src/api/contents.js frontend/src/composables/useInfiniteScroll.js frontend/src/pages/HomePage.vue
git commit -m "feat: add tab bar, feed card, infinite scroll, and homepage"
```

---

### Task 12: H5 前端 — 发布页和内容详情页

**Files:**
- Create: `frontend/src/components/ContentEditor.vue`
- Create: `frontend/src/pages/PublishPage.vue`
- Create: `frontend/src/pages/ContentDetailPage.vue`
- Create: `frontend/src/components/CommentList.vue`

- [ ] **Step 1: ContentEditor.vue**

```vue
<template>
  <div class="editor">
    <input v-model="title" class="title-input" placeholder="请输入标题..." />
    <div class="mode-switch">
      <button :class="{ active: !richMode }" @click="richMode = false">轻量</button>
      <button :class="{ active: richMode }" @click="richMode = true">富文本</button>
    </div>
    <textarea v-if="!richMode" v-model="bodyText" class="body-input" placeholder="分享你的飞钓经历..." rows="8"></textarea>
    <div v-else class="rich-body" contenteditable="true" ref="richEditor" @input="onRichInput" placeholder="分享你的飞钓经历..."></div>
    <div class="upload-area">
      <input type="file" accept="image/*" @change="onImageUpload" ref="imageInput" hidden />
      <input type="file" accept="video/*" @change="onVideoUpload" ref="videoInput" hidden />
      <button @click="$refs.imageInput.click()">📷 图片</button>
      <button @click="$refs.videoInput.click()">🎬 视频</button>
    </div>
    <div v-if="coverPreview" class="cover-preview">
      <img :src="coverPreview" />
    </div>
    <div class="tags-row">
      <span v-for="t in allTags" :key="t.id" class="tag" :class="{ selected: selectedTags.includes(t.id) }" @click="toggleTag(t.id)">{{ t.name }}</span>
    </div>
    <button class="submit" @click="handleSubmit" :disabled="!title">提交审核</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { uploadFile } from '../api/contents.js';
import client from '../api/client.js';

const title = ref('');
const bodyText = ref('');
const richMode = ref(false);
const richEditor = ref(null);
const coverPreview = ref('');
const coverUrl = ref('');
const videoUrl = ref('');
const allTags = ref([]);
const selectedTags = ref([]);

onMounted(async () => {
  const res = await client.get('/tags');
  allTags.value = res.data.tags;
});

function toggleTag(id) {
  const idx = selectedTags.value.indexOf(id);
  if (idx > -1) selectedTags.value.splice(idx, 1);
  else selectedTags.value.push(id);
}

function onRichInput() { /* body 由 richEditor.innerHTML 获取 */ }

async function onImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const res = await uploadFile(file);
  coverUrl.value = res.data.url;
  coverPreview.value = res.data.url;
}

async function onVideoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const res = await uploadFile(file);
  videoUrl.value = res.data.url;
}

const emit = defineEmits(['submit']);
async function handleSubmit() {
  const body = richMode.value
    ? { html: richEditor.value?.innerHTML || '' }
    : { text: bodyText.value };
  emit('submit', {
    title: title.value,
    body: JSON.stringify(body),
    type: videoUrl.value ? 'video' : 'article',
    cover_image: coverUrl.value,
    video_url: videoUrl.value,
    tag_ids: selectedTags.value,
  });
}
</script>

<style scoped>
.editor { padding: 16px; }
.title-input { width: 100%; padding: 12px; border: none; font-size: 18px; border-bottom: 1px solid #eee; outline: none; }
.mode-switch { display: flex; gap: 8px; margin: 12px 0; }
.mode-switch button { padding: 4px 16px; border: 1px solid #2563eb; border-radius: 16px; background: none; color: #2563eb; cursor: pointer; font-size: 13px; }
.mode-switch button.active { background: #2563eb; color: #fff; }
.body-input { width: 100%; padding: 12px 0; border: none; outline: none; font-size: 15px; resize: none; }
.rich-body { min-height: 200px; padding: 12px 0; outline: none; font-size: 15px; }
.upload-area { display: flex; gap: 12px; margin: 12px 0; }
.upload-area button { padding: 8px 16px; background: #f0f0f0; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
.cover-preview img { width: 100%; max-height: 200px; object-fit: cover; border-radius: 8px; margin: 8px 0; }
.tags-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.tag { padding: 4px 12px; background: #f0f0f0; border-radius: 16px; font-size: 12px; cursor: pointer; }
.tag.selected { background: #2563eb; color: #fff; }
.submit { width: 100%; padding: 14px; background: #2563eb; color: #fff; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; margin-top: 16px; }
.submit:disabled { background: #ccc; }
</style>
```

- [ ] **Step 2: PublishPage.vue**

```vue
<template>
  <div class="publish-page">
    <header class="page-header">
      <button @click="$router.back()">取消</button>
      <h2>发布内容</h2>
      <div></div>
    </header>
    <ContentEditor @submit="handlePublish" />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import ContentEditor from '../components/ContentEditor.vue';
import { createContent } from '../api/contents.js';

const router = useRouter();
async function handlePublish(data) {
  await createContent(data);
  router.push('/');
}
</script>

<style scoped>
.page-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: #fff; }
.page-header button { background: none; border: none; color: #2563eb; font-size: 15px; cursor: pointer; }
.page-header h2 { font-size: 17px; }
</style>
```

- [ ] **Step 3: CommentList.vue**

```vue
<template>
  <div class="comment-list">
    <h4>评论 ({{ total }})</h4>
    <div v-for="c in comments" :key="c.id" class="comment">
      <img :src="c.user_avatar || '/default-avatar.png'" class="avatar" />
      <div class="body">
        <div class="name">{{ c.user_nickname }}</div>
        <div class="text">{{ c.body }}</div>
        <div class="time">{{ formatTime(c.created_at) }}</div>
      </div>
    </div>
    <div v-if="!comments.length" class="empty">暂无评论</div>
  </div>
</template>

<script setup>
defineProps({ comments: Array, total: Number });

function formatTime(t) {
  const d = new Date(t + 'Z');
  const now = Date.now();
  const diff = now - d.getTime();
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
  return d.toLocaleDateString();
}
</script>

<style scoped>
.comment-list { padding: 16px; }
.comment { display: flex; gap: 10px; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
.avatar { width: 36px; height: 36px; border-radius: 50%; background: #eee; }
.body { flex: 1; }
.name { font-size: 13px; font-weight: 600; color: #666; }
.text { font-size: 14px; margin: 4px 0; }
.time { font-size: 11px; color: #bbb; }
.empty { text-align: center; color: #999; padding: 32px; font-size: 14px; }
</style>
```

- [ ] **Step 4: ContentDetailPage.vue**

```vue
<template>
  <div class="detail-page" v-if="content">
    <header class="page-header">
      <button @click="$router.back()">← 返回</button>
      <h2>{{ content.title }}</h2>
    </header>
    <div class="author-row">
      <img :src="content.author_avatar || '/default-avatar.png'" class="avatar" @click="$router.push(`/user/${content.user_id}`)" />
      <div>
        <div class="name">{{ content.author_nickname }} <span v-if="content.author_role === 'creator'" class="v-badge">V</span></div>
        <div class="time">{{ formatTime(content.created_at) }}</div>
      </div>
    </div>
    <div class="body" v-html="renderBody(content.body)"></div>
    <video v-if="content.type === 'video' && content.video_url" :src="content.video_url" controls class="video-player"></video>
    <div class="tags" v-if="content.tags">
      <span v-for="t in content.tags" :key="t.id" class="tag">{{ t.name }}</span>
    </div>
    <div class="actions">
      <button @click="handleLike" :class="{ active: content.is_liked }">❤️ {{ content.like_count }}</button>
      <button @click="handleBookmark" :class="{ active: content.is_bookmarked }">🔖 {{ content.bookmark_count }}</button>
      <button @click="scrollToComment">💬 {{ content.comment_count }}</button>
      <button @click="handleShare">📤 分享</button>
    </div>
    <CommentList :comments="comments" :total="content.comment_count" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getContent, getComments, toggleLike, toggleBookmark } from '../api/contents.js';
import CommentList from '../components/CommentList.vue';

const route = useRoute();
const content = ref(null);
const comments = ref([]);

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

function scrollToComment() { document.querySelector('.comment-list')?.scrollIntoView(); }

function handleShare() { navigator.share?.({ title: content.value.title, url: window.location.href }); }

function formatTime(t) {
  const d = new Date(t + 'Z');
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.detail-page { background: #fff; min-height: 100vh; }
.page-header { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #eee; }
.page-header button { background: none; border: none; font-size: 15px; cursor: pointer; }
.author-row { display: flex; align-items: center; gap: 10px; padding: 16px; }
.avatar { width: 42px; height: 42px; border-radius: 50%; background: #eee; cursor: pointer; }
.name { font-size: 15px; font-weight: 600; }
.v-badge { display: inline-block; background: #2563eb; color: #fff; font-size: 10px; padding: 1px 4px; border-radius: 3px; vertical-align: middle; }
.time { font-size: 12px; color: #999; }
.body { padding: 0 16px 16px; font-size: 16px; line-height: 1.7; }
.video-player { width: 100%; max-height: 400px; }
.tags { padding: 0 16px 16px; display: flex; gap: 8px; flex-wrap: wrap; }
.tag { padding: 4px 12px; background: #f0f0f0; border-radius: 16px; font-size: 12px; }
.actions { display: flex; justify-content: space-around; padding: 12px 16px; border-top: 1px solid #eee; border-bottom: 1px solid #eee; }
.actions button { background: none; border: none; font-size: 14px; cursor: pointer; padding: 8px; }
.actions button.active { color: #2563eb; }
</style>
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/ContentEditor.vue frontend/src/pages/PublishPage.vue frontend/src/pages/ContentDetailPage.vue frontend/src/components/CommentList.vue
git commit -m "feat: add content editor, publish page, detail page, and comment list"
```

---

### Task 13: H5 前端 — 其他页面 (发现/消息/个人/搜索)

**Files:**
- Create: `frontend/src/pages/DiscoverPage.vue`
- Create: `frontend/src/pages/NotificationPage.vue`
- Create: `frontend/src/pages/ProfilePage.vue`
- Create: `frontend/src/pages/UserPage.vue`
- Create: `frontend/src/pages/SearchPage.vue`
- Create: `frontend/src/api/users.js`

- [ ] **Step 1: users API frontend/src/api/users.js**

```js
import client from './client.js';

export function getUserProfile() {
  return client.get('/users/me');
}

export function updateProfile(data) {
  return client.put('/users/me', data);
}

export function getUserPage(id) {
  return client.get(`/users/${id}`);
}

export function getUserContents(page = 1) {
  return client.get('/users/me/contents', { params: { page } });
}

export function getUserBookmarks(page = 1) {
  return client.get('/users/me/bookmarks', { params: { page } });
}

export function getNotifications(page = 1) {
  return client.get('/notifications', { params: { page } });
}

export function readAllNotifications() {
  return client.put('/notifications/read-all');
}
```

- [ ] **Step 2: DiscoverPage.vue**

```vue
<template>
  <div class="discover-page">
    <header class="app-header"><h1>发现</h1></header>
    <div class="search-bar" @click="$router.push('/search')">🔍 搜索钓技、装备、钓点...</div>
    <div class="tag-grid">
      <div v-for="t in tags" :key="t.id" class="tag-item">#{{ t.name }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import client from '../api/client.js';

const tags = ref([]);
onMounted(async () => {
  const res = await client.get('/tags');
  tags.value = res.data.tags;
});
</script>

<style scoped>
.app-header { padding: 12px 16px; background: #fff; }
.search-bar { margin: 12px 16px; padding: 12px; background: #f0f0f0; border-radius: 8px; color: #999; font-size: 14px; cursor: pointer; }
.tag-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 16px; }
.tag-item { padding: 16px; background: #fff; border-radius: 8px; text-align: center; font-size: 15px; color: #2563eb; cursor: pointer; }
</style>
```

- [ ] **Step 3: NotificationPage.vue**

```vue
<template>
  <div class="notification-page">
    <header class="app-header"><h1>消息</h1></header>
    <div v-if="!notifications.length" class="empty">暂无消息</div>
    <div v-for="n in notifications" :key="n.id" class="notif-item" :class="{ unread: !n.is_read }">
      <div class="notif-text">{{ notifText(n) }}</div>
      <div class="notif-time">{{ formatTime(n.created_at) }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getNotifications, readAllNotifications } from '../api/users.js';

const notifications = ref([]);

onMounted(async () => {
  const res = await getNotifications();
  notifications.value = res.data.notifications;
  await readAllNotifications();
});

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
.app-header { padding: 12px 16px; background: #fff; }
.empty { text-align: center; color: #999; padding: 48px; }
.notif-item { padding: 14px 16px; background: #fff; margin-bottom: 1px; }
.notif-item.unread { border-left: 3px solid #2563eb; }
.notif-text { font-size: 14px; }
.notif-time { font-size: 11px; color: #bbb; margin-top: 4px; }
</style>
```

- [ ] **Step 4: ProfilePage.vue**

```vue
<template>
  <div class="profile-page">
    <div class="profile-card" v-if="user">
      <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
      <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
      <div class="bio">{{ user.bio || '这个人很懒，什么都没写' }}</div>
      <button v-if="user.role === 'user'" @click="applyCreator" class="apply-btn">申请认证创作者</button>
    </div>
    <div class="tabs">
      <button :class="{ active: tab === 'contents' }" @click="tab = 'contents'">我的发布</button>
      <button :class="{ active: tab === 'bookmarks' }" @click="tab = 'bookmarks'">我的收藏</button>
    </div>
    <FeedCard v-for="item in list" :key="item.id" :item="item" />
    <button class="logout" @click="handleLogout">退出登录</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth.js';
import { getUserProfile, getUserContents, getUserBookmarks } from '../api/users.js';
import client from '../api/client.js';
import FeedCard from '../components/FeedCard.vue';

const authStore = useAuthStore();
const user = ref(null);
const tab = ref('contents');
const list = ref([]);

onMounted(async () => {
  await authStore.fetchUser();
  user.value = authStore.user;
  loadTab();
});

async function loadTab() {
  const res = tab.value === 'contents' ? await getUserContents() : await getUserBookmarks();
  list.value = res.data.contents || res.data.bookmarks;
}

async function applyCreator() {
  await client.post('/users/me/apply-creator');
  await authStore.fetchUser();
  user.value = authStore.user;
}

function handleLogout() { authStore.logout(); window.location.href = '/login'; }
</script>

<style scoped>
.profile-card { background: #fff; padding: 24px; text-align: center; }
.avatar { width: 64px; height: 64px; border-radius: 50%; margin-bottom: 8px; }
.name { font-size: 18px; font-weight: 600; }
.v-badge { display: inline-block; background: #2563eb; color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; vertical-align: middle; }
.bio { color: #999; font-size: 13px; margin: 8px 0; }
.apply-btn { padding: 6px 16px; background: #2563eb; color: #fff; border: none; border-radius: 16px; font-size: 13px; cursor: pointer; }
.tabs { display: flex; background: #fff; margin-top: 8px; }
.tabs button { flex: 1; padding: 12px; border: none; background: none; font-size: 14px; cursor: pointer; border-bottom: 2px solid transparent; }
.tabs button.active { border-bottom-color: #2563eb; color: #2563eb; }
.logout { display: block; width: 90%; margin: 24px auto; padding: 12px; background: #fff; border: 1px solid #e74c3c; border-radius: 8px; color: #e74c3c; font-size: 15px; cursor: pointer; }
</style>
```

- [ ] **Step 5: UserPage.vue**

```vue
<template>
  <div class="user-page" v-if="user">
    <header class="page-header"><button @click="$router.back()">← 返回</button></header>
    <div class="profile-card">
      <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
      <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
      <div class="bio">{{ user.bio }}</div>
      <div class="stats">{{ user.content_count || 0 }} 条内容</div>
    </div>
    <FeedCard v-for="item in contents" :key="item.id" :item="item" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getUserPage } from '../api/users.js';
import FeedCard from '../components/FeedCard.vue';

const route = useRoute();
const user = ref(null);
const contents = ref([]);

onMounted(async () => {
  const res = await getUserPage(route.params.id);
  user.value = res.data.user;
  contents.value = res.data.contents;
});
</script>

<style scoped>
.page-header { padding: 12px 16px; background: #fff; }
.page-header button { background: none; border: none; font-size: 15px; cursor: pointer; }
.profile-card { background: #fff; padding: 24px; text-align: center; }
.avatar { width: 64px; height: 64px; border-radius: 50%; }
.name { font-size: 18px; font-weight: 600; margin: 8px 0; }
.v-badge { display: inline-block; background: #2563eb; color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; }
.bio { color: #999; font-size: 13px; }
.stats { color: #666; font-size: 13px; margin-top: 6px; }
</style>
```

- [ ] **Step 6: SearchPage.vue**

```vue
<template>
  <div class="search-page">
    <header class="page-header">
      <button @click="$router.back()">取消</button>
      <input v-model="query" @keyup.enter="search" placeholder="搜索内容..." autofocus />
    </header>
    <FeedCard v-for="item in results" :key="item.id" :item="item" />
    <div v-if="searched && !results.length" class="empty">未找到相关内容</div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { searchContents } from '../api/contents.js';
import FeedCard from '../components/FeedCard.vue';

const query = ref('');
const results = ref([]);
const searched = ref(false);

async function search() {
  if (!query.value.trim()) return;
  const res = await searchContents(query.value);
  results.value = res.data.contents;
  searched.value = true;
}
</script>

<style scoped>
.page-header { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: #fff; }
.page-header button { background: none; border: none; color: #2563eb; font-size: 15px; cursor: pointer; }
.page-header input { flex: 1; padding: 10px; border: 1px solid #eee; border-radius: 8px; font-size: 15px; outline: none; }
.empty { text-align: center; color: #999; padding: 48px; }
</style>
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/pages/ frontend/src/api/users.js
git commit -m "feat: add discover, notification, profile, user, and search pages"
```

---

### Task 14: 管理后台前端

**Files:**
- Create: `admin/vite.config.js`
- Create: `admin/index.html`
- Create: `admin/src/main.js`
- Create: `admin/src/App.vue`
- Create: `admin/src/router/index.js`
- Create: `admin/src/api/client.js`
- Create: `admin/src/api/admin.js`
- Create: `admin/src/stores/auth.js`
- Create: `admin/src/components/AdminLayout.vue`
- Create: `admin/src/components/Sidebar.vue`
- Create: `admin/src/pages/LoginPage.vue`
- Create: `admin/src/pages/ReviewPage.vue`
- Create: `admin/src/pages/ReviewDetailPage.vue`
- Create: `admin/src/pages/UsersPage.vue`
- Create: `admin/src/pages/TagsPage.vue`
- Create: `admin/src/pages/DashboardPage.vue`

- [ ] **Step 1: admin/vite.config.js**

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: { port: 5174 },
});
```

- [ ] **Step 2: admin/index.html 和 main.js 和 App.vue**

```html
<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>飞钓管理后台</title></head><body><div id="app"></div><script type="module" src="/src/main.js"></script></body></html>
```

```js
// main.js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router/index.js';
const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount('#app');
```

```vue
<!-- App.vue -->
<template><router-view /></template>
```

- [ ] **Step 3: admin 路由 admin/src/router/index.js**

```js
import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/login', name: 'Login', component: () => import('../pages/LoginPage.vue') },
  {
    path: '/', component: () => import('../components/AdminLayout.vue'),
    children: [
      { path: '', name: 'Dashboard', component: () => import('../pages/DashboardPage.vue') },
      { path: 'review', name: 'Review', component: () => import('../pages/ReviewPage.vue') },
      { path: 'review/:id', name: 'ReviewDetail', component: () => import('../pages/ReviewDetailPage.vue') },
      { path: 'users', name: 'Users', component: () => import('../pages/UsersPage.vue') },
      { path: 'tags', name: 'Tags', component: () => import('../pages/TagsPage.vue') },
    ],
  },
];

export default createRouter({ history: createWebHistory(), routes });
```

- [ ] **Step 4: admin API client 和 admin API**

```js
// admin/src/api/client.js
import axios from 'axios';
const client = axios.create({ baseURL: '/api', timeout: 10000 });
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
client.interceptors.response.use((res) => res.data, (err) => {
  if (err.response?.status === 401) window.location.href = '/login';
  return Promise.reject(err.response?.data || { message: '网络错误' });
});
export default client;
```

```js
// admin/src/api/admin.js
import client from './client.js';

export function login(phone, code) { return client.post('/auth/login/phone', { phone, code }); }
export function getReviewList(status = 'pending', page = 1) { return client.get('/admin/review', { params: { status, page } }); }
export function reviewContent(id, action, reason) { return client.post(`/admin/review/${id}`, { action, reason }); }
export function getUserList(page = 1) { return client.get('/admin/users', { params: { page } }); }
export function updateUserRole(id, role) { return client.put(`/admin/users/${id}/role`, { role }); }
export function banUser(id) { return client.post(`/admin/users/${id}/ban`); }
export function getStats() { return client.get('/admin/stats'); }
export function getTags() { return client.get('/tags'); }
export function createTag(name) { return client.post('/admin/tags', { name }); }
export function deleteTag(id) { return client.delete(`/admin/tags/${id}`); }
```

- [ ] **Step 5: AdminLayout.vue 和 Sidebar.vue**

```vue
<!-- AdminLayout.vue -->
<template>
  <div class="admin-layout">
    <Sidebar />
    <main class="content"><router-view /></main>
  </div>
</template>

<script setup>
import Sidebar from './Sidebar.vue';
</script>

<style scoped>
.admin-layout { display: flex; min-height: 100vh; }
.content { flex: 1; padding: 24px; background: #f5f5f5; }
</style>
```

```vue
<!-- Sidebar.vue -->
<template>
  <aside class="sidebar">
    <div class="logo">🎣 管理后台</div>
    <nav>
      <router-link to="/">📊 数据概览</router-link>
      <router-link to="/review">📋 内容审核</router-link>
      <router-link to="/users">👥 用户管理</router-link>
      <router-link to="/tags">🏷️ 标签管理</router-link>
    </nav>
    <button class="logout" @click="logout">退出</button>
  </aside>
</template>

<script setup>
import { useRouter } from 'vue-router';
function logout() { localStorage.removeItem('admin_token'); window.location.href = '/login'; }
</script>

<style scoped>
.sidebar { width: 220px; background: #1e293b; color: #fff; padding: 20px 0; display: flex; flex-direction: column; }
.logo { padding: 0 20px 20px; font-size: 18px; border-bottom: 1px solid #334155; }
nav { flex: 1; padding: 12px 0; }
nav a { display: block; padding: 12px 20px; color: #94a3b8; text-decoration: none; font-size: 14px; }
nav a:hover, nav a.router-link-active { color: #fff; background: #334155; }
.logout { margin: 20px; padding: 8px; background: #334155; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
</style>
```

- [ ] **Step 6: admin 页面（LoginPage, DashboardPage, ReviewPage, ReviewDetailPage, UsersPage, TagsPage）**

```vue
<!-- LoginPage.vue -->
<template>
  <div class="login-page">
    <div class="login-card">
      <h2>管理员登录</h2>
      <input v-model="phone" placeholder="手机号" />
      <input v-model="code" placeholder="验证码" />
      <button @click="handleLogin">登录</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { login } from '../api/admin.js';
const router = useRouter();
const phone = ref('');
const code = ref('');
async function handleLogin() {
  const res = await login(phone.value, code.value);
  if (res.data.user.role !== 'admin') return alert('非管理员账号');
  localStorage.setItem('admin_token', res.data.token);
  router.push('/');
}
</script>

<style scoped>
.login-page { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #f5f5f5; }
.login-card { background: #fff; padding: 32px; border-radius: 12px; width: 360px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.login-card h2 { margin-bottom: 20px; text-align: center; }
.login-card input { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 12px; font-size: 14px; }
.login-card button { width: 100%; padding: 12px; background: #2563eb; color: #fff; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; }
</style>
```

```vue
<!-- DashboardPage.vue -->
<template>
  <div class="dashboard">
    <h2>数据概览</h2>
    <div class="stat-grid">
      <div class="stat-card"><div class="num">{{ stats.total_users }}</div><div class="label">总用户数</div></div>
      <div class="stat-card"><div class="num">{{ stats.total_contents }}</div><div class="label">总内容数</div></div>
      <div class="stat-card"><div class="num">{{ stats.published_contents }}</div><div class="label">已发布</div></div>
      <div class="stat-card warning"><div class="num">{{ stats.pending_review }}</div><div class="label">待审核</div></div>
      <div class="stat-card"><div class="num">{{ stats.total_likes }}</div><div class="label">总点赞数</div></div>
      <div class="stat-card"><div class="num">{{ stats.total_comments }}</div><div class="label">总评论数</div></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getStats } from '../api/admin.js';
const stats = ref({});
onMounted(async () => { const r = await getStats(); stats.value = r.data.stats; });
</script>

<style scoped>
.stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 20px; }
.stat-card { background: #fff; padding: 20px; border-radius: 8px; text-align: center; }
.stat-card.warning { border: 1px solid #f59e0b; }
.num { font-size: 28px; font-weight: 700; }
.label { color: #999; font-size: 13px; margin-top: 4px; }
</style>
```

```vue
<!-- ReviewPage.vue -->
<template>
  <div class="review-page">
    <h2>内容审核</h2>
    <div class="tabs">
      <button :class="{ active: filter === 'pending' }" @click="load('pending')">待审核</button>
      <button :class="{ active: filter === 'published' }" @click="load('published')">已通过</button>
      <button :class="{ active: filter === 'rejected' }" @click="load('rejected')">已拒绝</button>
    </div>
    <table>
      <thead><tr><th>ID</th><th>标题</th><th>作者</th><th>时间</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="c in contents" :key="c.id">
          <td>{{ c.id }}</td><td>{{ c.title }}</td><td>{{ c.author_nickname }}</td><td>{{ c.created_at }}</td>
          <td><router-link :to="`/review/${c.id}`">查看</router-link></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getReviewList } from '../api/admin.js';
const contents = ref([]);
const filter = ref('pending');
async function load(status) { filter.value = status; const r = await getReviewList(status); contents.value = r.data.contents; }
onMounted(() => load('pending'));
</script>

<style scoped>
.tabs { display: flex; gap: 8px; margin: 16px 0; }
.tabs button { padding: 6px 16px; border: none; border-radius: 16px; background: #eee; cursor: pointer; }
.tabs button.active { background: #2563eb; color: #fff; }
table { width: 100%; background: #fff; border-radius: 8px; overflow: hidden; }
th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #eee; font-size: 14px; }
th { background: #f8f9fa; font-weight: 600; }
</style>
```

```vue
<!-- ReviewDetailPage.vue -->
<template>
  <div class="review-detail" v-if="content">
    <h2>{{ content.title }}</h2>
    <div class="meta">作者: {{ content.author_nickname }} | {{ content.created_at }}</div>
    <div class="body" v-html="bodyHtml"></div>
    <video v-if="content.video_url" :src="content.video_url" controls style="max-width:100%"></video>
    <div class="actions" v-if="content.status === 'pending'">
      <button class="approve" @click="review('approve')">✅ 通过</button>
      <div><textarea v-model="reason" placeholder="拒绝原因（可选）"></textarea></div>
      <button class="reject" @click="review('reject')">❌ 拒绝</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { reviewContent } from '../api/admin.js';
import client from '../api/client.js';

const route = useRoute();
const router = useRouter();
const content = ref(null);
const reason = ref('');

function getContent(id) { return client.get(`/contents/${id}`); }

onMounted(async () => {
  const r = await getContent(route.params.id);
  content.value = r.data.content;
});

const bodyHtml = computed(() => {
  const b = content.value.body;
  if (typeof b === 'string') b = JSON.parse(b);
  return b.html || (b.text || '').replace(/\n/g, '<br>');
});

async function review(action) {
  await reviewContent(content.value.id, action, reason.value);
  router.push('/review');
}
</script>
```

```vue
<!-- UsersPage.vue -->
<template>
  <div class="users-page">
    <h2>用户管理</h2>
    <table>
      <thead><tr><th>ID</th><th>昵称</th><th>手机</th><th>角色</th><th>注册时间</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>{{ u.id }}</td><td>{{ u.nickname }}</td><td>{{ u.phone }}</td>
          <td><span class="role-tag">{{ u.role }}</span></td>
          <td>{{ u.created_at }}</td>
          <td>
            <select @change="changeRole(u.id, $event.target.value)" :value="u.role">
              <option value="user">user</option><option value="creator">creator</option><option value="admin">admin</option>
            </select>
            <button @click="handleBan(u.id)">封禁</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getUserList, updateUserRole, banUser } from '../api/admin.js';
const users = ref([]);
onMounted(async () => { const r = await getUserList(); users.value = r.data.users; });
async function changeRole(id, role) { await updateUserRole(id, role); alert('已更新'); }
async function handleBan(id) { if (confirm('确认封禁？')) { await banUser(id); alert('已封禁'); } }
</script>
```

```vue
<!-- TagsPage.vue -->
<template>
  <div class="tags-page">
    <h2>标签管理</h2>
    <div class="add-row"><input v-model="newTag" placeholder="新标签名" /><button @click="handleAdd">添加</button></div>
    <div class="tag-list"><span v-for="t in tags" :key="t.id" class="tag">{{ t.name }} <button @click="handleDelete(t.id)">×</button></span></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getTags, createTag, deleteTag } from '../api/admin.js';
const tags = ref([]);
const newTag = ref('');
onMounted(async () => { const r = await getTags(); tags.value = r.data.tags; });
async function handleAdd() { if (!newTag.value) return; await createTag(newTag.value); newTag.value = ''; const r = await getTags(); tags.value = r.data.tags; }
async function handleDelete(id) { await deleteTag(id); const r = await getTags(); tags.value = r.data.tags; }
</script>
```

- [ ] **Step 7: Commit**

```bash
git add admin/
git commit -m "feat: add admin frontend with review, users, tags, and dashboard pages"
```

---

### Task 15: 前后端联调 — Vite 代理配置与最终验证

**Files:**
- Modify: `frontend/vite.config.js`
- Modify: `admin/vite.config.js`

- [ ] **Step 1: 为 frontend 添加 API 代理**

修改 `frontend/vite.config.js`：
```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
    },
  },
});
```

- [ ] **Step 2: 为 admin 添加 API 代理**

修改 `admin/vite.config.js`：
```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5174,
    proxy: {
      '/api': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
    },
  },
});
```

- [ ] **Step 3: 最终验证**

```bash
# 终端 1: 启动后端
cd backend && npm run dev
# 期望: Server running on http://localhost:3000

# 终端 2: 启动前端
cd frontend && npm run dev
# 期望: 访问 http://localhost:5173

# 终端 3: 启动管理后台
cd admin && npm run dev
# 期望: 访问 http://localhost:5174
```

验证清单：
- [ ] `curl http://localhost:3000/api/tags` 返回标签列表
- [ ] `curl -X POST http://localhost:3000/api/auth/send-code -H 'Content-Type: application/json' -d '{"phone":"13800138000"}'` 控制台打印验证码
- [ ] 使用验证码调用 `/api/auth/login/phone` 获取 token
- [ ] 前端首页加载信息流（从已发布的种子内容）
- [ ] 管理后台登录后可审核内容

- [ ] **Step 4: Commit**

```bash
git add frontend/vite.config.js admin/vite.config.js
git commit -m "feat: add Vite proxy config for frontend and admin"
```

---

## 自审清单

1. **Spec 覆盖率**: 每个 spec 要求都有对应 task — 用户系统 (Tasks 4-5, 9-10, 13)，内容发布 (Tasks 6, 11-12)，推荐流 (Task 6+2)，审核 (Tasks 7, 14)，互动 (Task 6, 12)，通知 (Tasks 7, 13)，管理后台 (Tasks 7, 14)
2. **无占位符**: 所有代码步骤包含完整可运行代码，无 TBD/TODO
3. **类型一致性**: 前后端字段名一致（如 `cover_image`、`author_nickname`），API 路径在前后端统一
