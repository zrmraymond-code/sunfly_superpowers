# 飞钓知识库分类导航设计

## 目标

将现有扁平Feed内容流重构为有分类体系的知识库，让用户能按"对象鱼→推荐毛钩"、"抛投技巧"、"绑制/装备/作钓知识"等路径找到内容。

## 导航结构

首页Header Tabs（4个）：

```
推荐 | 对象鱼 | 抛投课堂 | 知识
```

- **推荐**：全站Feed，保持现有逻辑不变
- **对象鱼**：按鱼种浏览，每种鱼关联推荐毛钩
- **抛投课堂**：抛投技巧内容集合（暂无内容，UGC填充）
- **知识**：三个子板块入口 — 绑制知识 / 装备知识 / 作钓知识

## 数据模型

### categories 表（双层分类）

```sql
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
```

- `parent_id = NULL` 为一级分类，非NULL为二级分类
- `type` 区分板块类型，决定前端UI模板
  - `fish`：对象鱼，详情页带关联毛钩
  - `cast`：抛投课堂，直接展示内容流
  - `wiki`：知识类，展示二级分类标签+内容流
- `cover_image`：鱼种图片/分类封面
- `description`：鱼种习性简介/分类说明

### contents 表新增字段

```sql
ALTER TABLE contents ADD COLUMN category_id INTEGER REFERENCES categories(id);
```

- 旧字段 `tags`（通过 content_tags 表）保留，用于热门标签展示
- `category_id` 是主要分类归属

### fish_flies 关联表（对象鱼↔毛钩，多对多）

```sql
CREATE TABLE IF NOT EXISTS fish_flies (
  fish_id INTEGER NOT NULL REFERENCES categories(id),
  content_id INTEGER NOT NULL REFERENCES contents(id),
  sort_order INTEGER DEFAULT 0,
  PRIMARY KEY (fish_id, content_id)
);
```

## 分类数据

### 一级分类

| id | name | type | parent_id | 说明 |
|----|------|------|-----------|------|
| 1 | 对象鱼 | fish | NULL | 按鱼种浏览，关联毛钩 |
| 2 | 抛投课堂 | cast | NULL | 抛投技巧，直接内容流 |
| 3 | 绑制知识 | wiki | NULL | 毛钩绑制 |
| 4 | 装备知识 | wiki | NULL | 杆轮线组线结 |
| 5 | 作钓知识 | wiki | NULL | 安全涉水钓鱼收纳 |

注：前端"知识"Tab不是独立一级分类，而是聚合展示 id=3,4,5 三个wiki类型分类。

### 二级分类

**对象鱼**（parent=1, type=fish）：
- 翘嘴、鲈鱼、虹鳟、褐鳟、溪鳟、马口

**抛投课堂**（parent=2, type=cast）：
- 滚抛、过头抛、Spey

**绑制知识**（parent=3, type=wiki）：
- 干式毛钩、湿蝇、若虫、饰带/带条、陆生、鲈鱼饵

**装备知识**（parent=4, type=wiki）：
- 杆、轮、线组、线结

**作钓知识**（parent=5, type=wiki）：
- 安全、涉水、钓鱼、收纳

## 旧wiki数据迁移

旧SQL中有4个category_id，共155篇文章，映射关系：

| 旧cat_id | 篇数 | 内容示例 | → 新二级分类 |
|-----------|------|----------|-------------|
| 2 | 43 | Adams, Wulff, BWO, Light Cahill | 绑制知识 > 干式毛钩 |
| 3 | 28 | March Brown Wet, Blae&Black, North Country Spider | 绑制知识 > 湿蝇 |
| 4 | 39 | Pheasant Tail, Hare's Ear, Rainbow Warrior | 绑制知识 > 若虫 |
| 5 | 40 | Woolly Bugger, Mickey Finn, Muddler Minnow | 绑制知识 > 饰带/带条 |

迁移逻辑：修改 seed.js，在导入wiki时根据旧 category_id 写入新的 category_id。

## 前端页面

### 1. 首页Tabs（改造 HomePage.vue）

Header tabs 从 `推荐 | 热门 | 关注` 改为 `推荐 | 对象鱼 | 抛投课堂 | 知识`。

- **推荐**：保持现有 getFeed() 调用不变
- **对象鱼**：调用 `GET /api/categories?type=fish` → 展示鱼种网格（图标+名称），点击进 `/fish/:id`
- **抛投课堂**：调用 `GET /api/categories/2/contents` → FeedCard内容流
- **知识**：展示3个卡片入口（绑制/装备/作钓），点击进 `/knowledge/:id`

### 2. 鱼种详情页 `/fish/:id`

```
┌─────────────────────────┐
│  ← 翘嘴                 │  PageHeader
├─────────────────────────┤
│  [鱼种封面图]            │
│  习性：中上层肉食性       │
│  分布：全国淡水水域       │
│  季节：4-10月            │
├─────────────────────────┤
│  推荐毛钩                │  ← 从 fish_flies 查询
│  ┌────┐ ┌────┐ ┌────┐   │
│  │ 图 │ │ 图 │ │ 图 │   │  FeedCard 2列网格
│  │查理│ │野鸡│ │... │   │
│  └────┘ └────┘ └────┘   │
├─────────────────────────┤
│  相关内容                │  ← contents where category_id=鱼种id
│  (用户投稿的翘嘴相关文章)  │
└─────────────────────────┘
```

关联毛钩区域：展示鱼种关联的绑制文章（带封面图），点击跳转到内容详情页。这是"鱼→毛钩"的关联图核心功能。

### 3. 知识子板块页 `/knowledge/:id`

- 顶部：一级分类名称（如"绑制知识"）
- 二级分类：横向滑动标签（全部 | 干式毛钩 | 湿蝇 | 若虫 | ...）
- 下方：当前选中的二级分类下的文章列表（FeedCard网格）
- 支持分页滚动加载

### 4. 内容详情页改动

ContentDetailPage 顶部增加面包屑导航：
`绑制知识 > 干式毛钩 > 亚当斯（Adams）`

## 后端API

```
GET /api/categories?type=fish          → 鱼种列表（一级+二级）
GET /api/categories?type=wiki          → 知识分类树（3个一级+所有二级）
GET /api/categories/:id                → 单个分类详情
GET /api/categories/:id/contents       → 分类下文章（分页），支持二级分类筛选 ?child_id=x
GET /api/categories/:id/flies          → 鱼种关联的毛钩列表
POST /api/categories/:id/flies         → 管理员添加鱼种↔毛钩关联（需admin权限）
DELETE /api/categories/:id/flies/:cid  → 管理员删除关联
```

Feed API 扩展：
```
GET /api/feed?category_id=2            → 抛投课堂的内容流
```

## 实施边界

**本次只做：**
- categories 表 + fish_flies 表创建
- 旧数据迁移
- 首页4个Tab切换
- 鱼种列表页 + 鱼种详情页（含关联毛钩）
- 知识子板块页
- 内容详情页面包屑
- 后端分类CRUD API

**本次不做：**
- 管理后台的分类编辑界面（admin手动操作数据库/seed）
- UGC发布时的分类选择（后续迭代）
- 搜索功能的分类筛选
