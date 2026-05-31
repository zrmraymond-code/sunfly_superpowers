# 商城增强设计 Spec

> 完善购物车、商品详情、店小二权限、支付功能

## 1. 角色体系

### 1.1 角色精简

数据库 `users.role` CHECK 约束更新：

```
CHECK(role IN ('creator','shop_admin','admin'))
```

- **creator** — 默认注册角色。可浏览购买、发布内容、申请 shop_admin
- **shop_admin** — 电商管理者。管理商品/订单/促销/数据
- **admin** — 系统管理员。所有权限 + 用户管理 + 内容审核 + shop_admin 审批

### 1.2 shop_admin 申请流程

1. creator 在 ProfilePage 点击"申请成为店小二"
2. 调用 `POST /api/users/me/apply-shop-admin`，status 变为 `pending_shop_admin`
3. admin 在 admin 后台看到申请列表，审批通过后 role → `shop_admin`

### 1.3 权限矩阵

| 操作 | creator | shop_admin | admin |
|------|:---:|:---:|:---:|
| 浏览/购买商品 | ✅ | ✅ | ✅ |
| 发布内容 | ✅ | ✅ | ✅ |
| 管理商品(CRUD) | ❌ | ✅ | ✅ |
| 查看所有订单 | ❌ | ✅ | ✅ |
| 订单状态变更 | ❌ | ✅ | ✅ |
| 退款处理 | ❌ | ✅ | ✅ |
| 销售数据看板 | ❌ | ✅ | ✅ |
| 分类/促销管理 | ❌ | ✅ | ✅ |
| 用户管理/审核 | ❌ | ❌ | ✅ |
| 审批 shop_admin | ❌ | ❌ | ✅ |

---

## 2. 支付系统

### 2.1 支付流程

```
CheckoutPage → PayPage(选支付宝/微信) → POST /api/payment/pay → 成功 → order.status=paid
                                                                  → 失败 → 留在 PayPage
```

### 2.2 订单状态机

```
pending ──pay──▶ paid ──ship──▶ shipped ──complete──▶ completed
  │                                   
  ├──cancel──▶ cancelled              
  │                                   
  └──(shop_admin refund)──▶ refunded  
```

### 2.3 模拟支付

**`POST /api/payment/pay`**
```json
// Request
{ "order_id": 1, "method": "alipay|wechat" }
// Response
{ "success": true, "data": { "transaction_id": "SIM-20260519-XXXX" } }
```

后端逻辑：
1. 查订单存在且 status=pending
2. 更新订单 status=paid, paid_at=now, payment_method=method
3. 返回模拟交易号

### 2.4 支付回调预留

```
POST /api/payment/notify/alipay   → 接收支付宝异步通知（占位）
POST /api/payment/notify/wechat   → 接收微信支付异步通知（占位）
```

目前直接返回 `{ success: true }`，后续接入真实支付时替换内部逻辑。

### 2.5 订单表扩展

`orders` 表新增字段：

```sql
payment_method TEXT CHECK(payment_method IN ('alipay','wechat')),
address TEXT DEFAULT '{}',    -- JSON: { name, phone, province, city, district, detail }
remark TEXT DEFAULT '',
invoice TEXT DEFAULT ''       -- JSON: { type, title, tax_no }
```

---

## 3. 商品详情增强

### 3.1 ProductDetailPage 升级

翻新布局（自上而下）：

1. **多图轮播** — ImageCarousel 组件，支持左右滑动、缩略图导航
2. **价格行** — 现价 + 原价(划线) + 销量
3. **标题 + 标签** — 商品名称 + 新品/热卖标签
4. **规格选择** — SkuSelector 组件，支持颜色/尺寸等多维度
5. **发货信息** — 发货地 + 快递 + 是否包邮
6. **3D 模型展示** — Model3DViewer 组件（Three.js），点击"3D预览"全屏展示
7. **详情富文本** — 图文详情（支持 HTML 渲染）
8. **商品参数表** — 品牌/材质/重量/产地等 key-value 列表
9. **用户评价** — ProductReviews 组件，星级 + 文字 + 图片

### 3.2 products 表扩展

```sql
-- 新增字段
images TEXT DEFAULT '[]',         -- JSON 数组: ["url1","url2"]
model_3d_url TEXT,                -- 3D 模型文件 URL (glTF/glb)
specs TEXT DEFAULT '[]',          -- JSON: [{ name, values:[] }]
params TEXT DEFAULT '{}',         -- JSON: { 品牌:"", 材质:"" }
detail_html TEXT DEFAULT '',      -- 富文本详情
sales_count INTEGER DEFAULT 0,    -- 销量
shipping_from TEXT DEFAULT '',    -- 发货地
free_shipping INTEGER DEFAULT 0,  -- 是否包邮
badges TEXT DEFAULT '[]'          -- JSON: ["新品","热卖"]
```

### 3.3 新组件

| 组件 | 技术 | 用途 |
|------|------|------|
| ImageCarousel | CSS scroll-snap + touch events | 多图左右滑动 |
| SkuSelector | 纯 Vue 状态管理 | 规格多维度选择 |
| Model3DViewer | Three.js + GLTFLoader | 3D 模型旋转/缩放 |
| ProductReviews | 现有 CommentList 扩展 | 星级评分 + 图文评价 |

---

## 4. 购物车完善

### 4.1 CartPage 新增功能

- **全选/单选** — 每项 checkbox，全选 checkbox。底部显示"已选 X 件"
- **收藏移到收藏夹** — 每项右侧 ... 菜单：删除 / 移到收藏
- **库存校验** — 加减数量时限制不超过 stock
- **失效提示** — 已下架商品灰显，标注"已失效"

### 4.2 新增 CheckoutPage

路由：`/checkout`

内容（从上到下）：
1. **收货地址** — AddressPicker 组件（已存地址选择 + 新建地址）
2. **订单明细** — 从购物车选中的商品列表（只读）
3. **配送方式** — 快递 / 自提
4. **优惠券** — 占位区域（暂无数据时隐藏）
5. **订单备注** — textarea
6. **发票信息** — 展开式表单（抬头类型/抬头名称/税号）
7. **费用合计** — 商品总额 + 运费 + 优惠
8. **提交订单按钮** — 生成订单，跳转 PayPage

### 4.3 收货地址

用户可有多个地址，设一个默认。

```sql
CREATE TABLE addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  detail TEXT NOT NULL,
  is_default INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

AddressPicker：底部弹出面板，列表展示已有地址 + "新建地址"按钮

---

## 5. 店小二管理后台

### 5.1 入口

- PC：Sidebar 新增"电商管理"入口（仅 shop_admin 可见）
- Mobile：ProfilePage 或 TabBar 某个入口

### 5.2 页面清单

| 页面 | 路由 | 说明 |
|------|------|------|
| ShopAdminDashboard | `/shop-admin` | 销售数据看板（今日/本周/本月 订单数/金额） |
| ShopAdminProducts | `/shop-admin/products` | 商品列表，搜索/筛选/上下架/编辑/删除 |
| ShopAdminProductEdit | `/shop-admin/products/:id?` | 新建/编辑商品表单 |
| ShopAdminOrders | `/shop-admin/orders` | 全部订单列表，按状态筛选 |
| ShopAdminOrderDetail | `/shop-admin/orders/:id` | 订单详情 + 发货/退款操作 |

### 5.3 看板数据

`GET /api/shop-admin/dashboard` 返回：
```json
{
  "today_orders": 5,
  "today_amount": 1230,
  "week_orders": 32,
  "week_amount": 8760,
  "month_orders": 120,
  "pending_orders": 3,
  "total_products": 45
}
```

### 5.4 商品管理 CRUD

- **新建商品**：表单含所有商品字段（标题/描述/图片/3D模型/规格/参数/详情/价格/库存）
- **编辑商品**：同新建表单，预填已有数据
- **上下架**：新增 `products.status` 字段 (published/draft/removed)
- **删除**：软删除（status=removed），不物理删除

### 5.5 订单管理

- 订单列表：状态筛选 tabs（全部/待支付/已支付/已发货/已完成/已取消/已退款）
- 订单详情：订单信息 + 商品明细 + 收货地址 + 操作按钮
- 操作：发货（填写快递单号）→ status=shipped；退款 → status=refunded

### 5.6 后端路由

```
GET    /api/shop-admin/dashboard
GET    /api/shop-admin/products
POST   /api/shop-admin/products
PUT    /api/shop-admin/products/:id
DELETE /api/shop-admin/products/:id
GET    /api/shop-admin/orders
GET    /api/shop-admin/orders/:id
PUT    /api/shop-admin/orders/:id/ship
PUT    /api/shop-admin/orders/:id/refund
```

所有路由需要 `shop_admin` 或 `admin` 权限。

---

## 6. 文件清单

### 新增文件 (18)

```
backend/src/
├── services/payment.js
├── services/shopAdmin.js
├── routes/payment.js
├── routes/shopAdmin.js

frontend/src/
├── pages/
│   ├── CheckoutPage.vue
│   ├── PayPage.vue
│   ├── ShopAdminDashboard.vue
│   ├── ShopAdminProducts.vue
│   ├── ShopAdminProductEdit.vue
│   ├── ShopAdminOrders.vue
│   └── ShopAdminOrderDetail.vue
├── components/
│   ├── ImageCarousel.vue
│   ├── SkuSelector.vue
│   ├── Model3DViewer.vue
│   ├── AddressPicker.vue
│   └── StarRating.vue
├── api/shopAdmin.js
└── pages/ProductReviews.vue
```

### 修改文件 (15)

```
backend/src/
├── db/schema.js              -- 新增表/字段, 角色 CHECK 更新
├── routes/users.js           -- 新增 apply-shop-admin
├── routes/shop.js            -- 新增地址 CRUD
├── services/shop.js          -- 扩展 checkout(地址/备注/发票), 库存校验
├── services/users.js         -- 新增 applyShopAdmin
├── middleware/auth.js        -- 新增 requireShopAdmin
├── index.js                  -- 注册新路由

frontend/src/
├── pages/ShopPage.vue        -- 适配新产品字段
├── pages/ProductDetailPage.vue -- 全面升级
├── pages/CartPage.vue        -- 全选/收藏/库存/失效
├── pages/ProfilePage.vue     -- 申请店小二入口
├── router/index.js           -- 新增路由
├── components/ProductCard.vue -- 适配新产品字段
├── api/users.js              -- 新增 applyShopAdmin
└── components/Sidebar.vue    -- 电商管理入口
```

---

## 7. 自检

- [x] 角色从4个精简为3个 (creator/shop_admin/admin)
- [x] 支付为模拟模式，预留真实接口
- [x] 3D模型可选（model_3d_url 为空时不显示入口）
- [x] 购物车全选/部分结算、库存校验
- [x] 收货地址管理系统
- [x] 店小二完整后台（看板+商品+订单）
- [x] 所有 API 遵循现有 `{ success, data, message }` 格式
