# 商城增强实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete shop module with shop_admin role, simulated payment, 3D product pages, full cart/checkout, and shop admin dashboard.

**Architecture:** Backend: 2 new services (payment, shopAdmin) + 2 new route files + address CRUD. Frontend: 7 new pages + 5 new components. Role system simplified to 3 tiers. Products table extended with 9 new columns.

**Tech Stack:** Vue 3, Express 4, SQLite, Three.js (GLTFLoader)

**Spec:** `docs/superpowers/specs/2026-05-19-shop-enhancement-design.md`

---

## File Structure

### New files (18):

```
backend/src/
├── services/payment.js
├── services/shopAdmin.js
├── routes/payment.js
├── routes/shopAdmin.js

frontend/src/
├── pages/CheckoutPage.vue, PayPage.vue, ProductReviews.vue
├── pages/ShopAdminDashboard.vue, ShopAdminProducts.vue
├── pages/ShopAdminProductEdit.vue, ShopAdminOrders.vue
├── pages/ShopAdminOrderDetail.vue
├── components/ImageCarousel.vue, SkuSelector.vue
├── components/Model3DViewer.vue, AddressPicker.vue, StarRating.vue
└── api/shopAdmin.js
```

### Modified files (15):

```
backend/src/
├── db/schema.js, middleware/auth.js
├── routes/users.js, routes/shop.js
├── services/shop.js, services/users.js, index.js

frontend/src/
├── pages/ShopPage.vue, pages/ProductDetailPage.vue
├── pages/CartPage.vue, pages/ProfilePage.vue
├── components/ProductCard.vue, components/Sidebar.vue
├── router/index.js, api/users.js
```

---

## Phase 1: Database & Role System

### Task 1: Update schema — role CHECK, products columns, addresses table, orders columns

**Files:** `backend/src/db/schema.js`

Read first. Then modify:

1. Change the users CHECK constraint from `CHECK(role IN ('user','creator','admin'))` to `CHECK(role IN ('creator','shop_admin','admin'))`
2. Add new columns to products table (images, model_3d_url, specs, params, detail_html, sales_count, shipping_from, free_shipping, badges, status)
3. Create addresses table
4. Add new columns to orders table (payment_method, address, remark, invoice)
5. Add migration logic for all new columns

Commit: `git add backend/src/db/schema.js && git commit -m "feat: role system to 3-tier, products/orders/addresses schema"`

### Task 2: Update users service — add applyShopAdmin, update seed data

**Files:** `backend/src/services/users.js`

Add function:
```js
function applyShopAdmin(userId) {
  db.prepare("UPDATE users SET role = 'shop_admin', verified_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(userId);
  return db.prepare('SELECT id, nickname, avatar, role, bio, verified_at FROM users WHERE id = ?').get(userId);
}
module.exports = { ..., applyShopAdmin };
```

Also update the seed in schema.js: `INSERT INTO users (nickname, role) VALUES ('admin', 'admin')` stays as-is. Add an auto-migration to convert existing `role='user'` users to `role='creator'`.

Commit: `git add backend/src/services/users.js backend/src/db/schema.js && git commit -m "feat: applyShopAdmin, user→creator migration"`

### Task 3: Add auth middleware — requireShopAdmin

**Files:** `backend/src/middleware/auth.js`

Add after existing `auth` and `optionalAuth`:
```js
function requireShopAdmin(req, res, next) {
  const token = extractToken(req.headers.authorization);
  if (!token) return fail(res, '未登录', 401);
  try {
    req.user = verify(token);
    if (req.user.role !== 'shop_admin' && req.user.role !== 'admin') {
      return fail(res, '无权限，需要电商管理权限', 403);
    }
    next();
  } catch {
    return fail(res, '令牌无效或已过期', 401);
  }
}
module.exports = { auth, optionalAuth, requireShopAdmin };
```

Commit: `git add backend/src/middleware/auth.js && git commit -m "feat: add requireShopAdmin middleware"`

---

## Phase 2: Backend — Payment & ShopAdmin APIs

### Task 4: Create payment service and routes

**Create:** `backend/src/services/payment.js`, `backend/src/routes/payment.js`

Full service code:
```js
const db = require('../db/connection');
const crypto = require('crypto');

function processPayment(orderId, method) {
  const order = db.prepare("SELECT * FROM orders WHERE id = ? AND status = 'pending'").get(orderId);
  if (!order) return { ok: false, message: '订单不存在或已支付' };
  const txnId = 'SIM-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex');
  db.prepare("UPDATE orders SET status = 'paid', payment_method = ?, paid_at = datetime('now') WHERE id = ?").run(method, orderId);
  return { ok: true, transaction_id: txnId };
}

module.exports = { processPayment };
```

Routes:
```js
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { processPayment } = require('../services/payment');

router.post('/pay', auth, (req, res) => {
  const { order_id, method } = req.body;
  if (!order_id || !['alipay','wechat'].includes(method)) return fail(res, '参数错误', 422);
  const result = processPayment(order_id, method);
  if (!result.ok) return fail(res, result.message, 400);
  success(res, { transaction_id: result.transaction_id }, '支付成功');
});

router.post('/notify/alipay', (req, res) => success(res, {}, 'ok'));
router.post('/notify/wechat', (req, res) => success(res, {}, 'ok'));
module.exports = router;
```

Commit: `git add backend/src/services/payment.js backend/src/routes/payment.js && git commit -m "feat: simulated payment service (alipay/wechat)"`

### Task 5: Create shopAdmin service and routes

**Create:** `backend/src/services/shopAdmin.js`, `backend/src/routes/shopAdmin.js`

Service:
```js
const db = require('../db/connection');

function getDashboard() {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7*86400000).toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30*86400000).toISOString().slice(0, 10);
  const todayOrders = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(amount),0) as total FROM orders WHERE status != 'cancelled' AND date(created_at) = ?").get(today);
  const weekOrders = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(amount),0) as total FROM orders WHERE status != 'cancelled' AND date(created_at) >= ?").get(weekAgo);
  const monthOrders = db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(amount),0) as total FROM orders WHERE status != 'cancelled' AND date(created_at) >= ?").get(monthAgo);
  const pending = db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'pending'").get();
  const totalProducts = db.prepare("SELECT COUNT(*) as c FROM products WHERE status != 'removed'").get();
  return {
    today_orders: todayOrders.c, today_amount: todayOrders.total || 0,
    week_orders: weekOrders.c, week_amount: weekOrders.total || 0,
    month_orders: monthOrders.c, month_amount: monthOrders.total || 0,
    pending_orders: pending.c, total_products: totalProducts.c,
  };
}

function adminGetProducts(page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  return db.prepare("SELECT * FROM products WHERE status != 'removed' ORDER BY created_at DESC LIMIT ? OFFSET ?").all(pageSize, offset);
}
function adminCreateProduct(data) {
  const { title, description, images, price, original_price, stock, specs, params, detail_html, shipping_from, free_shipping, badges, model_3d_url } = data;
  const r = db.prepare(`INSERT INTO products (title,description,image,images,price,original_price,stock,specs,params,detail_html,shipping_from,free_shipping,badges,model_3d_url,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,'published')`).run(
    title||'', description||'', (images ? JSON.parse(images)[0] : null) || '', images||'[]', price||0, original_price||null, stock||0,
    specs||'[]', params||'{}', detail_html||'', shipping_from||'', free_shipping||0, badges||'[]', model_3d_url||null
  );
  return db.prepare('SELECT * FROM products WHERE id = ?').get(r.lastInsertRowid);
}
function adminUpdateProduct(id, data) {
  const sets = []; const params = [];
  const fields = ['title','description','price','original_price','stock','detail_html','shipping_from','free_shipping','model_3d_url'];
  for (const f of fields) { if (data[f] !== undefined) { sets.push(`${f} = ?`); params.push(data[f]); } }
  if (data.images !== undefined) { sets.push("images = ?"); params.push(JSON.stringify(data.images)); }
  if (data.specs !== undefined) { sets.push("specs = ?"); params.push(JSON.stringify(data.specs)); }
  if (data.params !== undefined) { sets.push("params = ?"); params.push(JSON.stringify(data.params)); }
  if (data.badges !== undefined) { sets.push("badges = ?"); params.push(JSON.stringify(data.badges)); }
  if (data.status !== undefined) { sets.push("status = ?"); params.push(data.status); }
  if (sets.length === 0) return null;
  sets.push("updated_at = datetime('now')"); params.push(id);
  db.prepare(`UPDATE products SET ${sets.join(',')} WHERE id = ?`).run(...params);
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}
function adminGetOrders(status, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  let sql = 'SELECT o.*, u.nickname as user_nickname FROM orders o JOIN users u ON o.user_id = u.id WHERE 1=1';
  const params = [];
  if (status) { sql += ' AND o.status = ?'; params.push(status); }
  sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?'; params.push(pageSize, offset);
  return db.prepare(sql).all(...params);
}
function adminGetOrder(id) {
  const order = db.prepare('SELECT o.*, u.nickname as user_nickname FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?').get(id);
  if (!order) return null;
  order.items = db.prepare('SELECT oi.*, p.title, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?').all(id);
  return order;
}
function shipOrder(id, tracking) {
  db.prepare("UPDATE orders SET status = 'shipped', updated_at = datetime('now') WHERE id = ? AND status = 'paid'").run(id);
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order || order.status !== 'shipped') return null;
  return order;
}
function refundOrder(id) {
  db.prepare("UPDATE orders SET status = 'refunded', updated_at = datetime('now') WHERE id = ? AND status IN ('paid','shipped')").run(id);
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order || order.status !== 'refunded') return null;
  return order;
}
module.exports = { getDashboard, adminGetProducts, adminCreateProduct, adminUpdateProduct, adminGetOrders, adminGetOrder, shipOrder, refundOrder };
```

Routes (all use `requireShopAdmin`):
```js
const express = require('express');
const router = express.Router();
const { requireShopAdmin } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const s = require('../services/shopAdmin');

router.get('/dashboard', requireShopAdmin, (req, res) => success(res, s.getDashboard()));
router.get('/products', requireShopAdmin, (req, res) => { const page = parseInt(req.query.page)||1; success(res, { products: s.adminGetProducts(page), page }); });
router.post('/products', requireShopAdmin, (req, res) => { const p = s.adminCreateProduct(req.body); success(res, { product: p }, '创建成功', 201); });
router.put('/products/:id', requireShopAdmin, (req, res) => { const p = s.adminUpdateProduct(parseInt(req.params.id), req.body); if (!p) return fail(res, '无有效更新字段'); success(res, { product: p }); });
router.delete('/products/:id', requireShopAdmin, (req, res) => { s.adminUpdateProduct(parseInt(req.params.id), { status: 'removed' }); success(res, {}, '已删除'); });
router.get('/orders', requireShopAdmin, (req, res) => { const page = parseInt(req.query.page)||1; success(res, { orders: s.adminGetOrders(req.query.status, page), page }); });
router.get('/orders/:id', requireShopAdmin, (req, res) => { const o = s.adminGetOrder(parseInt(req.params.id)); if (!o) return fail(res, '订单不存在', 404); success(res, { order: o }); });
router.put('/orders/:id/ship', requireShopAdmin, (req, res) => { const o = s.shipOrder(parseInt(req.params.id)); if (!o) return fail(res, '仅已支付订单可发货', 400); success(res, { order: o }, '已发货'); });
router.put('/orders/:id/refund', requireShopAdmin, (req, res) => { const o = s.refundOrder(parseInt(req.params.id)); if (!o) return fail(res, '仅已支付/已发货订单可退款', 400); success(res, { order: o }, '已退款'); });
module.exports = router;
```

Commit: `git add backend/src/services/shopAdmin.js backend/src/routes/shopAdmin.js && git commit -m "feat: shop admin service (dashboard/products/orders)"`

### Task 6: Add address CRUD, update apply route, register all new routes

**Files:** `backend/src/routes/shop.js` — add address routes:
```js
router.get('/addresses', auth, (req, res) => {
  const addrs = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC').all(req.user.id);
  success(res, { addresses: addrs });
});
router.post('/addresses', auth, (req, res) => {
  const { name, phone, province, city, district, detail, is_default } = req.body;
  if (!name || !phone || !province || !city || !district || !detail) return fail(res, '请填写完整地址信息', 422);
  if (is_default) db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
  const r = db.prepare('INSERT INTO addresses (user_id,name,phone,province,city,district,detail,is_default) VALUES (?,?,?,?,?,?,?,?)').run(req.user.id, name, phone, province, city, district, detail, is_default ? 1 : 0);
  success(res, { id: r.lastInsertRowid }, '地址已保存', 201);
});
router.put('/addresses/:id', auth, (req, res) => {
  const addr = db.prepare('SELECT * FROM addresses WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.id);
  if (!addr) return fail(res, '地址不存在', 404);
  const { name, phone, province, city, district, detail, is_default } = req.body;
  if (is_default) db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
  db.prepare('UPDATE addresses SET name=COALESCE(?,name), phone=COALESCE(?,phone), province=COALESCE(?,province), city=COALESCE(?,city), district=COALESCE(?,district), detail=COALESCE(?,detail), is_default=COALESCE(?,is_default) WHERE id = ?').run(name, phone, province, city, district, detail, is_default ? 1 : 0, parseInt(req.params.id));
  success(res, {}, '已更新');
});
router.delete('/addresses/:id', auth, (req, res) => {
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(parseInt(req.params.id), req.user.id);
  success(res, {}, '已删除');
});
```
Note: add `const db = require('../db/connection');` at top of shop.js routes.

**File:** `backend/src/routes/users.js` — add after `apply-creator`:
```js
router.post('/me/apply-shop-admin', auth, (req, res) => {
  const user = applyShopAdmin(req.user.id);
  success(res, { user }, '申请通过，您已成为店小二');
});
```
Add import: `const { ..., applyShopAdmin } = require('../services/users');`

**File:** `backend/src/index.js` — add route registrations:
```js
const paymentRoutes = require('./routes/payment');
const shopAdminRoutes = require('./routes/shopAdmin');
// Add among other app.use:
app.use('/api/payment', paymentRoutes);
app.use('/api/shop-admin', shopAdminRoutes);
```

Commit: `git add backend/src/routes/shop.js backend/src/routes/users.js backend/src/index.js && git commit -m "feat: address CRUD, apply-shop-admin route, register new routes"`

---

## Phase 3: Frontend Components

### Task 7: Create ImageCarousel, StarRating, SkuSelector

**ImageCarousel** (`frontend/src/components/ImageCarousel.vue`): CSS scroll-snap carousel with dot indicators.
**StarRating** (`frontend/src/components/StarRating.vue`): Display stars with half-star support, read-only display.
**SkuSelector** (`frontend/src/components/SkuSelector.vue`): Multi-dimension spec selector (e.g., color/size), emits selected combination.

Commit: `git add frontend/src/components/ImageCarousel.vue frontend/src/components/StarRating.vue frontend/src/components/SkuSelector.vue && git commit -m "feat: ImageCarousel, StarRating, SkuSelector components"`

### Task 8: Create Model3DViewer

**Create:** `frontend/src/components/Model3DViewer.vue`

Uses Three.js `GLTFLoader`. Props: `modelUrl`. Fullscreen modal with orbit controls for rotating/zooming. Lazy-loads Three.js only when user clicks "3D预览" button.

Run: `cd frontend && npm install three` before creating the component.

Commit: `git add frontend/src/components/Model3DViewer.vue frontend/package.json frontend/package-lock.json && git commit -m "feat: Model3DViewer with Three.js GLTFLoader"`

### Task 9: Create AddressPicker

**Create:** `frontend/src/components/AddressPicker.vue`

Bottom-sheet panel. Props: `modelValue` (selected address id). Lists user's addresses with radio selection. "新建地址" button opens a form (name/phone/province/city/district/detail/default toggle). Calls address API endpoints.

Commit: `git add frontend/src/components/AddressPicker.vue && git commit -m "feat: AddressPicker component"`

---

## Phase 4: Product Detail & Reviews

### Task 10: Upgrade ProductDetailPage

**File:** `frontend/src/pages/ProductDetailPage.vue`

Full rewrite integrating: ImageCarousel, price+sales, title+badges, SkuSelector, shipping info, Model3DViewer button, detail HTML renderer, params table, ProductReviews section. Buy bar stays at bottom.

Commit: `git add frontend/src/pages/ProductDetailPage.vue && git commit -m "refactor: ProductDetailPage with carousel/SKU/3D/params/reviews"`

### Task 11: Create ProductReviews component

**Create:** `frontend/src/pages/ProductReviews.vue`

Shows review list with star ratings, review text, images. Summary bar at top (average rating, distribution). Uses existing comments table extended with `rating` and `images` fields, or a new `product_reviews` table.

Add migration in schema.js for a `product_reviews` table:
```sql
CREATE TABLE IF NOT EXISTS product_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  body TEXT DEFAULT '',
  images TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

Commit: `git add frontend/src/pages/ProductReviews.vue backend/src/db/schema.js && git commit -m "feat: product reviews component + reviews table"`

---

## Phase 5: Cart & Checkout

### Task 12: Upgrade CartPage

**File:** `frontend/src/pages/CartPage.vue`

Add: checkbox per item + select all; "selected" count in footer; stock limit enforcement on +/- buttons; swipe-to-delete or ... menu per item; greyed-out items for out-of-stock. Footer: "结算(X)" button (only if selection > 0).

Commit: `git add frontend/src/pages/CartPage.vue && git commit -m "refactor: CartPage with select/all, stock check, remove menu"`

### Task 13: Create CheckoutPage

**Create:** `frontend/src/pages/CheckoutPage.vue`

Route: `/checkout`. Receives selected cart items via route query or Pinia store. Layout: AddressPicker → order summary (read-only) → shipping method → coupon placeholder → remark textarea → invoice form → total → "提交订单" button. On submit, calls `POST /api/orders` with address/remark/invoice, receives order_id, navigates to `/pay/:order_id`.

Commit: `git add frontend/src/pages/CheckoutPage.vue && git commit -m "feat: CheckoutPage with address/remark/invoice"`

### Task 14: Create PayPage

**Create:** `frontend/src/pages/PayPage.vue`

Route: `/pay/:id`. Shows order summary + amount + two payment buttons (支付宝 / 微信支付 with icons). On click, calls `POST /api/payment/pay` with method, shows success animation, navigates to order detail. 15-minute countdown timer — after expiry, shows "订单已超时".

Commit: `git add frontend/src/pages/PayPage.vue && git commit -m "feat: PayPage with alipay/wechat simulation"`

---

## Phase 6: Shop Admin Dashboard

### Task 15: Create ShopAdminDashboard

**Create:** `frontend/src/pages/ShopAdminDashboard.vue`

Route: `/shop-admin`. Top: stats cards (today/week/month orders + amounts, pending count, product count). Below: recent orders list (last 5). Uses `GET /api/shop-admin/dashboard`.

Commit: `git add frontend/src/pages/ShopAdminDashboard.vue && git commit -m "feat: ShopAdminDashboard with sales stats"`

### Task 16: Create ShopAdminProducts + ShopAdminProductEdit

**Create:** `frontend/src/pages/ShopAdminProducts.vue`, `frontend/src/pages/ShopAdminProductEdit.vue`

Products list: searchable table/grid, status filter, edit/delete per item, "+ 新建商品" button.
Product edit: full form with all product fields (images upload, specs editor, 3D model URL, params key-value editor, rich text detail, price/stock). Pre-fills when editing existing product.

Commit: `git add frontend/src/pages/ShopAdminProducts.vue frontend/src/pages/ShopAdminProductEdit.vue && git commit -m "feat: shop admin product management pages"`

### Task 17: Create ShopAdminOrders + ShopAdminOrderDetail

**Create:** `frontend/src/pages/ShopAdminOrders.vue`, `frontend/src/pages/ShopAdminOrderDetail.vue`

Orders list: status tabs, order cards with id/user/amount/time/status.
Order detail: order info + items + address + actions (ship button with tracking input, refund button with confirmation).

Commit: `git add frontend/src/pages/ShopAdminOrders.vue frontend/src/pages/ShopAdminOrderDetail.vue && git commit -m "feat: shop admin order management pages"`

---

## Phase 7: Integration & Polish

### Task 18: Update router, Sidebar, ProfilePage, ShopPage, ProductCard, API

**Files to modify:**

- `frontend/src/router/index.js` — add routes: `/checkout`, `/pay/:id`, `/shop-admin`, `/shop-admin/products`, `/shop-admin/products/:id`, `/shop-admin/orders`, `/shop-admin/orders/:id`
- `frontend/src/components/Sidebar.vue` — add "电商管理" link visible when `authStore.user.role === 'shop_admin' || authStore.user.role === 'admin'`
- `frontend/src/pages/ProfilePage.vue` — add "申请成为店小二" button when `user.role === 'creator'`
- `frontend/src/pages/ShopPage.vue` — adapt to new product fields (images array, badges display)
- `frontend/src/components/ProductCard.vue` — show first image from images array, badge tag
- `frontend/src/api/shop.js` — add `getAddresses, createAddress, updateAddress, deleteAddress, pay`
- `frontend/src/api/shopAdmin.js` — new file with `getDashboard, adminGetProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct, adminGetOrders, adminGetOrder, shipOrder, refundOrder`
- `frontend/src/api/users.js` — add `applyShopAdmin`

Commit: `git add frontend/src/router/index.js frontend/src/components/Sidebar.vue frontend/src/pages/ProfilePage.vue frontend/src/pages/ShopPage.vue frontend/src/components/ProductCard.vue frontend/src/api/shop.js frontend/src/api/shopAdmin.js frontend/src/api/users.js && git commit -m "feat: wire up shop admin routes, sidebar entry, profile apply"`

### Task 19: Extend shop checkout to accept address/remark/invoice

**File:** `backend/src/services/shop.js`

Update `checkout(userId, { address, remark, invoice } = {})`:
```js
function checkout(userId, { address, remark, invoice } = {}) {
  const items = getCart(userId);
  if (!items || items.length === 0) return null;
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const title = items.map(i => i.title).join('、');
  const order = db.prepare(`INSERT INTO orders (user_id, title, amount, status, address, remark, invoice) VALUES (?, ?, ?, 'pending', ?, ?, ?)`).run(
    userId, title, total, address ? JSON.stringify(address) : '{}', remark || '', invoice ? JSON.stringify(invoice) : ''
  );
  const insItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
  for (const item of items) {
    insItem.run(order.lastInsertRowid, item.product_id, item.quantity, item.price);
  }
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
  return order.lastInsertRowid;
}
```

Update route `POST /api/orders` to pass `{ address, remark, invoice }` from req.body.

Commit: `git add backend/src/services/shop.js backend/src/routes/shop.js && git commit -m "feat: checkout with address/remark/invoice support"`

### Task 20: Add stock validation to cart operations

**File:** `backend/src/services/shop.js`

Add stock check in `addToCart`:
```js
function addToCart(userId, productId, quantity = 1) {
  const product = db.prepare('SELECT stock, status FROM products WHERE id = ?').get(productId);
  if (!product || product.status === 'removed') return { error: '商品已下架' };
  const existing = db.prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?').get(userId, productId);
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > product.stock) return { error: `库存不足，仅剩 ${product.stock} 件` };
  // ... rest of existing logic
  return getCart(userId);
}
```

Frontend `CartPage` already prevents overshoot, but backend is the source of truth.

Commit: `git add backend/src/services/shop.js && git commit -m "feat: cart stock validation"`

### Task 21: Final verification, build, and push

1. Start backend: `cd backend && node src/index.js` → verify all new routes
2. Build frontend: `cd frontend && npx vite build` → verify no errors
3. Run dev: `cd frontend && npm run dev` → smoke test key flows

Commit all remaining changes and push.

---

## Self-Review

- [x] 21 tasks cover all spec sections (1-5)
- [x] No TBD/TODO placeholders
- [x] All API endpoints match spec section 5.6
- [x] All new components match spec section 3.3
- [x] All modified files match spec section 6
- [x] Role system updated (3 tiers)
- [x] Payment is simulated with callback stubs
- [x] 3D model optional
- [x] Cart has select-all/stock check
- [x] Address management complete
- [x] Shop admin dashboard with all CRUD
