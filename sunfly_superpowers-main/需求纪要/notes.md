20260521

# 数据库：

## 鱼 数据库
- 名称
- 图片
- 习性
- 地域

## 勾 数据库 
- 款式
- 照片
- 绑制视频
- 会员上传视频

## 会员 数据库
- 姓名
- 联系方式
- 内容
- 积分

# 服务
- 导钓服务
- 电商

# 其他
- 展现方式
-- 专业钓 
-- 业余钓
-- 会员内容

---

# AI 补充方案 (2026-05-21)

## 总体思路

现有数据库已有 users(会员)、categories(鱼种)、contents(内容/饵) 三张核心表。
需要增强字段 + 新增关联表，实现 **会员 ↔ 鱼 ↔ 饵** 三方联动。

```
         ┌──────────┐
         │  会员     │  users 增强
         │  users   │  + 姓名/联系方式/积分/段位
         └────┬─────┘
              │
     ┌───────┼────────┐
     │                 │
     ▼                 ▼
┌─────────┐     ┌──────────┐
│ 目标鱼   │◄───▶│  饵/勾    │
│ fish    │     │  flies   │
│ categories   │ contents  │
│ 增强      │     │  增强      │
└─────────┘     └──────────┘
```

---

## 一、鱼数据库 (fish_species)

**现状**: 用 categories 表的 type='fish' 存鱼种，只有 name/description/cover_image

**建议**: 新建独立 `fish_species` 表（或增强 categories），增加结构化字段：

```sql
-- 方案A: 增强 categories 表（推荐，改动最小）
ALTER TABLE categories ADD COLUMN habits TEXT DEFAULT '';       -- 习性
ALTER TABLE categories ADD COLUMN region TEXT DEFAULT '';       -- 分布地域
ALTER TABLE categories ADD COLUMN season TEXT DEFAULT '';       -- 最佳季节
ALTER TABLE categories ADD COLUMN water_type TEXT DEFAULT '';   -- 水域: 溪流/湖泊/水库
ALTER TABLE categories ADD COLUMN difficulty TEXT DEFAULT '1';  -- 难度 1-3
ALTER TABLE categories ADD COLUMN record_weight TEXT DEFAULT '';-- 常见体型
ALTER TABLE categories ADD COLUMN bait_preference TEXT DEFAULT '';-- 偏好饵型

-- 方案B: 独立 fish_species 表（信息量大时使用）
CREATE TABLE IF NOT EXISTS fish_species (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER REFERENCES categories(id),  -- 关联到 categories
  name TEXT NOT NULL,
  scientific_name TEXT,          -- 学名
  cover_image TEXT,
  habits TEXT,                   -- 习性（JSON或富文本）
  region TEXT,                   -- 分布地域
  season TEXT,                   -- 最佳作钓季节
  water_type TEXT,               -- 水域类型
  record_size TEXT,              -- 常见体型
  diet TEXT,                     -- 食性
  spawning_season TEXT,          -- 产卵期
  created_at TEXT DEFAULT (datetime('now'))
);
```

**推荐方案A**——直接在 categories 上加字段，避免重复表。现有翘嘴/鲈鱼等数据不动。

---

## 二、勾/饵数据库 (flies)

**现状**: 用 contents 表存饵的文章/视频（155篇wiki），通过 fish_flies 关联鱼种。缺少结构化字段。

**建议**: 增强 contents 表 + 新增鱼饵表

```sql
-- 增强 contents 表（存饵的文章/视频/教程）
ALTER TABLE contents ADD COLUMN difficulty TEXT DEFAULT '';     -- 绑制难度: 入门/中级/高阶
ALTER TABLE contents ADD COLUMN material_list TEXT DEFAULT '';  -- 材料清单 JSON
ALTER TABLE contents ADD COLUMN target_fish TEXT DEFAULT '';    -- 目标鱼种（冗余加速查询）
ALTER TABLE contents ADD COLUMN style TEXT DEFAULT '';          -- 款式: 干式/湿式/若虫/带条
ALTER TABLE contents ADD COLUMN hook_size TEXT DEFAULT '';      -- 钩型: #10-#20
ALTER TABLE contents ADD COLUMN is_tying_tutorial INTEGER DEFAULT 0; -- 是否为绑制教程
```

**fish_flies 表** 已存在，用于 鱼↔饵 关联：
```sql
-- 现有表，无需修改
CREATE TABLE IF NOT EXISTS fish_flies (
  fish_id INTEGER NOT NULL REFERENCES categories(id),   -- 鱼种ID
  content_id INTEGER NOT NULL REFERENCES contents(id),   -- 饵的文章ID
  sort_order INTEGER DEFAULT 0,
  PRIMARY KEY (fish_id, content_id)
);
```

**会员上传绑制视频**: 直接用 contents 表，type='video', category_id 指向对应绑制分类，user_id 记录上传者。

---

## 三、会员数据库 (users 增强)

**现状**: users 表有 nickname/avatar/role/bio，缺少姓名/联系方式/积分

**建议**:

```sql
-- 增强 users 表
ALTER TABLE users ADD COLUMN real_name TEXT DEFAULT '';         -- 真实姓名
ALTER TABLE users ADD COLUMN wechat_id TEXT DEFAULT '';         -- 微信号
ALTER TABLE users ADD COLUMN points INTEGER DEFAULT 0;          -- 积分
ALTER TABLE users ADD COLUMN level TEXT DEFAULT 'beginner'      -- 段位
  CHECK(level IN ('beginner','amateur','semi_pro','pro','master'));
ALTER TABLE users ADD COLUMN city TEXT DEFAULT '';              -- 所在城市
ALTER TABLE users ADD COLUMN expertise TEXT DEFAULT '[]';       -- 擅长鱼种 JSON [fish_id, ...]
ALTER TABLE users ADD COLUMN gear TEXT DEFAULT '[]';            -- 常用装备 JSON
ALTER TABLE users ADD COLUMN bio_detail TEXT DEFAULT '';        -- 详细自我介绍
ALTER TABLE users ADD COLUMN certified_guide INTEGER DEFAULT 0; -- 是否认证导钓
```

**积分系统**: 用独立的积分流水表，可追溯来源

```sql
CREATE TABLE IF NOT EXISTS points_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  points INTEGER NOT NULL,          -- 变动量（正=获得，负=消耗）
  reason TEXT NOT NULL,             -- 原因: publish/article/like/course_enroll
  ref_id INTEGER,                   -- 关联内容/订单ID
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_points_log_user ON points_log(user_id);
```

积分规则示例：
| 行为 | 积分 |
|------|------|
| 发布文章 | +10 |
| 发布视频/绑制教程 | +20 |
| 内容被点赞 | +1 |
| 课程报名 | +5 |
| 认证导钓 | +100 |
| 购买商品 | +订单金额÷10 |

---

## 四、联动关系表

### 4.1 会员 ↔ 鱼（擅长/偏好）

```sql
CREATE TABLE IF NOT EXISTS user_fish (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  fish_id INTEGER NOT NULL REFERENCES categories(id),
  type TEXT NOT NULL DEFAULT 'target'   -- target=目标鱼种, caught=钓到过, expert=擅长
    CHECK(type IN ('target','caught','expert')),
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(user_id, fish_id, type)
);
```

### 4.2 会员 ↔ 饵（绑制/使用/收藏）

```sql
CREATE TABLE IF NOT EXISTS user_flies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  content_id INTEGER NOT NULL REFERENCES contents(id),
  relation TEXT NOT NULL DEFAULT 'use'  -- use=用过, tie=会绑, favorite=收藏
    CHECK(relation IN ('use','tie','favorite')),
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(user_id, content_id, relation)
);
```

### 4.3 钓鱼记录（会员 用 饵 钓到 鱼）—— 三方联动的核心

```sql
CREATE TABLE IF NOT EXISTS catch_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  fish_id INTEGER NOT NULL REFERENCES categories(id),
  fly_id INTEGER REFERENCES contents(id),         -- 用的哪个饵
  location TEXT DEFAULT '',                         -- 钓点
  weight TEXT DEFAULT '',                           -- 重量
  length TEXT DEFAULT '',                           -- 长度
  weather TEXT DEFAULT '',                          -- 天气
  water_temp TEXT DEFAULT '',                       -- 水温
  notes TEXT DEFAULT '',                            -- 备注
  images TEXT DEFAULT '[]',                         -- 钓获照片
  catch_date TEXT DEFAULT (date('now')),
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_catch_user ON catch_records(user_id);
CREATE INDEX IF NOT EXISTS idx_catch_fish ON catch_records(fish_id);
```

---

## 五、现有映射 vs 需求对照

| 需求 | 现有 | 需补充 |
|------|------|--------|
| 鱼-名称 | categories.name ✓ | — |
| 鱼-图片 | categories.cover_image ✓ | — |
| 鱼-习性 | categories.description | habits/region/season 字段 |
| 鱼-地域 | 缺失 | region 字段 |
| 勾-款式 | contents 存饵 | style 字段 |
| 勾-照片 | contents.cover_image ✓ | — |
| 勾-绑制视频 | 缺失 | contents.type='video' + is_tying_tutorial |
| 勾-会员上传视频 | 缺失 | contents.type='video' + user_id |
| 会员-姓名 | 缺失 | real_name 字段 |
| 会员-联系方式 | 缺失 | phone + wechat_id 字段 |
| 会员-积分 | 缺失 | points + points_log |
| 鱼↔饵关联 | fish_flies ✓ | — |
| 会员↔鱼关联 | 缺失 | user_fish 表 |
| 会员↔饵关联 | 缺失 | user_flies 表 |
| 鱼↔饵↔会员 | 缺失 | catch_records 表 |
| 导钓服务 | guides 表 ✓ | users.certified_guide |
| 专业/业余展示 | 缺失 | users.level 字段 |

---

## 六、实施建议（分3期）

### 一期：字段增强（改动最小，当天完成）
- users 表加 real_name / wechat_id / points / level / city
- categories 表加 habits / region / season / water_type
- contents 表加 difficulty / style / hook_size / is_tying_tutorial

### 二期：联动表（核心功能）
- user_fish 表：会员擅长/偏好鱼种
- catch_records 表：钓获记录（三方联动）
- points_log 表：积分流水

### 三期：前端展示
- 会员主页：展示擅长鱼种 + 常用饵 + 钓获记录时间线
- 鱼种页：展示"擅长此鱼的钓友" + 推荐饵
- 饵页：展示"使用此饵的钓友" + "此饵适合的目标鱼"
- 专业/业余区分：会员列表筛选
