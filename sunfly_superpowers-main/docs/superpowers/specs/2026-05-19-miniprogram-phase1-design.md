# TD飞钓研造社 小程序 1期设计 Spec

> 平台迁移(uni-app) + 三级会员 + 微信支付 + 5项权益

## 1. 架构决策

### 1.1 双端策略

| 端 | 技术 | 用途 |
|----|------|------|
| 用户端 | uni-app (Vue 3) → 微信小程序 | 课程/会员/商城/服务 |
| 管理端 | 现有 Web (Vue 3 + Vite) | ShopAdmin后台 + Admin后台 |

**后端：** Express + SQLite 不变，新增会员/支付相关 API。

### 1.2 uni-app 项目结构

```
miniprogram/                  # uni-app 新建工程
├── pages/
│   ├── index/               # 首页（课程分类入口+会员卡片）
│   ├── knowledge/           # 5子分类课程列表
│   │   ├── species.vue      # 对象鱼
│   │   ├── casting.vue      # 抛投
│   │   ├── tying.vue        # 制饵
│   │   ├── gear.vue         # 装备
│   │   └── fishing.vue      # 作钓
│   ├── course/              
│   │   ├── detail.vue       # 课程详情（视频播放+购买/解锁）
│   │   └── player.vue       # 加密视频播放器
│   ├── shop/                # 商城（复用Web逻辑，适配uni-app）
│   ├── service/             # 服务矩阵（6种服务角色）
│   ├── member/              # 会员中心
│   │   ├── index.vue        # 会员等级页(TZ/TY/TX对比)
│   │   ├── subscribe.vue    # 订阅购买
│   │   └── benefits.vue     # 权益展示
│   ├── user/                # 个人中心
│   └── order/               # 订单
├── components/              # 迁移并适配的共享组件
├── api/                     # 复用现有 API 层
├── stores/                  # Pinia → 适配 uni-app
└── utils/
```

## 2. 会员体系

### 2.1 数据模型

```sql
-- 扩展现有 users 表
ALTER TABLE users ADD COLUMN member_tier TEXT DEFAULT 'TX' 
  CHECK(member_tier IN ('TX','TY','TZ'));
ALTER TABLE users ADD COLUMN member_expire_at TEXT;
ALTER TABLE users ADD COLUMN member_since TEXT;

-- 会员订阅记录
CREATE TABLE member_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  tier TEXT NOT NULL CHECK(tier IN ('TX','TY','TZ')),
  plan TEXT NOT NULL CHECK(plan IN ('monthly','yearly')),
  amount REAL NOT NULL,
  transaction_id TEXT,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  expire_at TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK(status IN ('active','expired','cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 2.2 三级权益矩阵

| 权益 | TX (合格爱好者) | TY (大师) | TZ (委员会) |
|------|:---:|:---:|:---:|
| 免费课程 | ✅ | ✅ | ✅ |
| 进阶课程 | 单课购买 | ✅ | ✅ |
| 高阶课程 | 单课购买 | 单课购买 | ✅ |
| 商城折扣 | 无 | 9折 | 8折 |
| 导钓预约 | 正常预约 | 优先预约 | 专属预约+定制 |
| 绑制服务 | 正常下单 | 9折 | 8折+定制 |
| 抛投指导 | 正常预约 | 优先预约 | 专属指导 |
| 线下活动 | 付费参加 | 优先报名 | 免费+优先 |
| 会员标识 | TX徽章 | TY徽章 | TZ金色徽章 |
| 价格 | 免费 | ¥298/年 或 ¥29.9/月 | ¥998/年 或 ¥99/月 |

### 2.3 会员标识

- UI 展示：头像右下角角标，昵称旁级别标签
- 颜色体系：TX=#52C41A(绿), TY=#1890FF(蓝), TZ=#FAAD14(金)
- 评价区、评论区显示会员等级标签

## 3. 知识模块改造

### 3.1 课程表扩展

```sql
-- 现有 courses 表新增字段
ALTER TABLE courses ADD COLUMN category TEXT 
  CHECK(category IN ('species','casting','tying','gear','fishing'));
ALTER TABLE courses ADD COLUMN tier_required TEXT DEFAULT 'TX'
  CHECK(tier_required IN ('TX','TY','TZ','paid'));
ALTER TABLE courses ADD COLUMN is_encrypted INTEGER DEFAULT 0;
ALTER TABLE courses ADD COLUMN series_id INTEGER REFERENCES course_series(id);
ALTER TABLE courses ADD COLUMN sort_order INTEGER DEFAULT 0;

-- 课程系列（如"翘嘴全攻略"包含多个视频）
CREATE TABLE course_series (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  cover_image TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 3.2 权限判断逻辑

```
用户访问课程:
├── tier_required = 'TX' → 所有人可看
├── tier_required = 'TY' → TX用户需会员升级或单买
├── tier_required = 'TZ' → TX/TY用户需单课购买
├── tier_required = 'paid' → 所有用户单课购买
└── user.member_tier >= tier_required → 会员免费看
```

### 3.3 视频加密

- 存储：视频文件 AES-128 加密存储于腾讯云 COS/VOD
- 播放：uni-app 调用微信 `VideoContext` + 解密 Key 下发
- 防盗：播放器水印（用户ID+时间戳），禁止录屏 API（如果平台支持）
- 简化方案：使用腾讯云 VOD 防盗链 + Token 鉴权

## 4. 微信支付

### 4.1 支付场景

| 场景 | 触发页 | 后端接口 |
|------|--------|----------|
| 购买课程 | 课程详情→购买弹窗 | `POST /api/payment/order` |
| 会员订阅 | 会员页→订阅购买 | `POST /api/payment/subscribe` |
| 商城购物 | 结算页→支付 | `POST /api/payment/order` |
| 服务购买 | 服务预约→支付 | `POST /api/payment/order` |

### 4.2 支付流程（微信小程序支付）

```
前端: wx.login() → code
      ↓
后端: code → openid (微信API)
      ↓
前端: 用户确认购买 → POST /api/payment/order
      ↓
后端: 统一下单(微信支付API) → prepay_id
      ↓
前端: wx.requestPayment({ prepay_id, ... })
      ↓
后端: 支付回调 → 更新订单状态
```

### 4.3 后端配置

```env
WECHAT_APP_ID=wx_miniapp_appid
WECHAT_APP_SECRET=wx_miniapp_secret
WECHAT_MCH_ID=商户号
WECHAT_MCH_KEY=商户API密钥
```

## 5. 权限门控

### 5.1 后端中间件

```js
// middleware/member.js
function requireTier(tier) {
  return (req, res, next) => {
    if (!req.user) return fail(res, '未登录', 401);
    const tiers = { TX: 1, TY: 2, TZ: 3 };
    if (tiers[req.user.member_tier] < tiers[tier]) {
      return fail(res, '需要更高会员等级', 403);
    }
    next();
  };
}
```

### 5.2 前端门控

- 路由守卫：页面级别检查 member_tier
- 组件级别：`v-if="userStore.canAccess('TY')"` 控制内容可见性
- 课程卡片：锁定图标 + "TY会员或¥XX购买" 标签

## 6. 删除清单

从 Web 前端移除：

| 文件 | 原因 |
|------|------|
| `frontend/src/components/Sidebar.vue` | 小程序无 PC 侧边栏 |
| `frontend/src/components/Model3DViewer.vue` | Three.js 不兼容小程序 |
| `frontend/src/pages/HomePage.vue` | 替换为小程序首页 |
| `frontend/src/pages/DiscoverPage.vue` | 已由 CommunityPage 接管 |
| `frontend/src/pages/PayPage.vue` | 替换为小程序支付流程 |
| `frontend/src/pages/LoginPage.vue` | 替换为 wx.login |
| `frontend/src/api/shop.js:pay` | 微信支付不走此通道 |
| `backend/src/services/payment.js:processPayment` | 模拟支付替换为真实微信支付 |

## 7. 保留清单（Web 管理端继续维护）

| 模块 | 用途 |
|------|------|
| ShopAdminDashboard/Products/Orders | 商品/订单管理 |
| ShopAdminProductEdit | 商品编辑 |
| Admin 后台 | 用户管理、审核 |
| 所有后端 API | 小程序和 Web 共享 |

## 8. 文件概览

### 新增 (uni-app 工程 ~25文件)

```
miniprogram/
├── pages/ (15个页面)
│   ├── index/index.vue
│   ├── knowledge/species.vue, casting.vue, tying.vue, gear.vue, fishing.vue
│   ├── course/detail.vue, player.vue
│   ├── member/index.vue, subscribe.vue, benefits.vue
│   ├── user/index.vue, orders.vue
│   ├── shop/index.vue, detail.vue
│   └── service/index.vue, booking.vue
├── components/ (6个)
│   ├── CourseCard.vue, MemberBadge.vue, TierCompare.vue
│   ├── VideoPlayer.vue, ServiceCard.vue, PayModal.vue
├── api/ (4个) client.js, courses.js, member.js, payment.js
├── stores/ (2个) user.js, cart.js
└── utils/ (复用Web: format.js, status.js, safeParse.js, toast.js)
```

### 后端新增

```
backend/src/
├── services/member.js       会员订阅/续费/查询
├── services/payment.js      重写：真实微信支付
├── routes/member.js         会员 API
├── routes/payment.js        重写支付路由
├── middleware/member.js     会员等级门控
└── db/schema.js             +会员表 +课程字段 +支付表
```

### 后端修改

```
backend/src/
├── routes/courses.js        新增分类筛选 + 权限判断
├── services/courses.js      新增 tier_required 查询
├── middleware/auth.js       JWT payload 新增 member_tier
├── services/users.js        新增 member_tier 默认值
└── index.js                 注册 member 路由
```

---

## 9. 自检

- [x] uni-app 为唯一前端框架，Web 降级为管理后台
- [x] 三级会员 (TX/TY/TZ) 含 年/月 两种订阅
- [x] 微信支付覆盖课程/会员/商城/服务
- [x] 5项权益全部落地（课程/折扣/预约/活动/标识）
- [x] 视频加密方案（腾讯云 VOD 防盗链）
- [x] 权限门控前后端双层
- [x] 删除/保留清单明确
- [x] 所有 API 遵循现有 `{ success, data, message }` 格式
