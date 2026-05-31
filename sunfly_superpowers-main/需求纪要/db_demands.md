# Sunfly 数据库需求文档

> 最后更新: 2026-05-21 | 状态: 一期+二期已完成，三期进行中

---

## 数据模型总览

```
会员(users) ──关注──▶ 会员(users)
    │                    │
    │ 擅长/打卡          │ 发布内容
    ▼                    ▼
 鱼种(categories) ◀──▶ 饵(contents) ──视频──▶ fly_videos
    │                    │
    └──── 钓获记录 ──────┘
        (catch_records)
```

---

## 核心表

### 1. users (会员)

| # | 字段 | 类型 | 说明 | 状态 |
|---|------|------|------|------|
| 1 | id | INTEGER PK | 主键 | ✓ |
| 2 | nickname | TEXT | 昵称 | ✓ |
| 3 | avatar | TEXT | 头像URL | ✓ |
| 4 | phone | TEXT UNIQUE | 手机号 | ✓ |
| 5 | email | TEXT | 邮箱 | ✓ |
| 6 | wechat_unionid | TEXT UNIQUE | 微信unionid | ✓ |
| 7 | wechat_id | TEXT | 微信号 | ✓ |
| 8 | password | TEXT | 密码 | ✓ |
| 9 | real_name | TEXT | 真实姓名 | ✓ |
| 10 | bio | TEXT | 简介 | ✓ |
| 11 | bio_detail | TEXT | 详细自我介绍 | ✓ |
| 12 | role | TEXT | creator/shop_admin/admin | ✓ |
| 13 | level | TEXT | beginner/amateur/semi_pro/pro/master | ✓ |
| 14 | points | INTEGER | 积分 | ✓ |
| 15 | city | TEXT | 所在城市 | ✓ |
| 16 | expertise | TEXT(JSON) | 擅长鱼种 [fish_id,...] | ✓ |
| 17 | caught_fish | TEXT(JSON) | 已打卡 [fish_id,...] | ✓ |
| 18 | gear | TEXT(JSON) | 常用装备 | ✓ |
| 19 | certified_guide | INTEGER | 认证导钓 0/1 | ✓ |
| 20 | verified_at | TEXT | 认证时间 | ✓ |
| 21 | created_at | TEXT | 注册时间 | ✓ |
| 22 | updated_at | TEXT | 更新时间 | ✓ |

### 2. categories (分类/鱼种)

| # | 字段 | 类型 | 说明 | 状态 |
|---|------|------|------|------|
| 1 | id | INTEGER PK | 主键 | ✓ |
| 2 | parent_id | INTEGER FK | 父分类(NULL=一级) | ✓ |
| 3 | name | TEXT | 名称 | ✓ |
| 4 | cover_image | TEXT | 封面图 | ✓ |
| 5 | description | TEXT | 描述 | ✓ |
| 6 | habits | TEXT | 习性 | ✓ |
| 7 | region | TEXT | 分布地域 | ✓ |
| 8 | season | TEXT | 最佳季节 | ✓ |
| 9 | water_type | TEXT | 水域类型 | ✓ |
| 10 | difficulty | TEXT | 难度 1-3 | ✓ |
| 11 | type | TEXT | fish/cast/wiki | ✓ |
| 12 | sort_order | INTEGER | 排序 | ✓ |
| 13 | created_at | TEXT | 创建时间 | ✓ |

### 3. contents (内容/饵)

| # | 字段 | 类型 | 说明 | 状态 |
|---|------|------|------|------|
| 1 | id | INTEGER PK | 主键 | ✓ |
| 2 | user_id | INTEGER FK | 作者 | ✓ |
| 3 | title | TEXT | 标题 | ✓ |
| 4 | body | TEXT(JSON) | 内容 {html, text} | ✓ |
| 5 | type | TEXT | article/video | ✓ |
| 6 | cover_image | TEXT | 封面图 | ✓ |
| 7 | video_url | TEXT | 视频地址 | ✓ |
| 8 | category_id | INTEGER FK | 所属分类 | ✓ |
| 9 | status | TEXT | draft/pending/published/rejected | ✓ |
| 10 | difficulty | TEXT | 绑制难度 | ✓ |
| 11 | style | TEXT | 款式: 干式/湿式/若虫/带条 | ✓ |
| 12 | hook_size | TEXT | 钩型 #10-#20 | ✓ |
| 13 | material_list | TEXT | 材料清单 | ✓ |
| 14 | is_tying_tutorial | INTEGER | 绑制教程 0/1 | ✓ |
| 15 | view_count | INTEGER | 浏览 | ✓ |
| 16 | like_count | INTEGER | 点赞 | ✓ |
| 17 | comment_count | INTEGER | 评论 | ✓ |
| 18 | created_at | TEXT | 创建时间 | ✓ |

### 4. courses (课程)

| # | 字段 | 类型 | 说明 |
|---|------|------|------|
| 1 | id | INTEGER PK | 主键 |
| 2 | title | TEXT | 课程名称 |
| 3 | description | TEXT | 描述 |
| 4 | cover_image | TEXT | 封面图 |
| 5 | price | REAL | 价格(0=免费) |
| 6 | is_free | INTEGER | 免费 0/1 |
| 7 | author_nickname | TEXT | 讲师 |
| 8 | chapters | TEXT(JSON) | 章节 [{title, duration}] |
| 9 | enroll_count | INTEGER | 报名数 |

---

## 关联表

### fish_flies (鱼↔饵)

| 字段 | 类型 | 说明 |
|------|------|------|
| fish_id | INTEGER FK → categories | 鱼种 |
| content_id | INTEGER FK → contents | 饵文章 |
| sort_order | INTEGER | 排序 |
| PK | (fish_id, content_id) | |

### fly_videos (饵↔视频)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | |
| fly_id | INTEGER FK → contents | 饵 |
| video_id | INTEGER FK → contents | 视频 |
| uploaded_by | INTEGER FK → users | 上传者 |
| type | TEXT | official/member |

### user_fish (会员↔鱼)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | |
| user_id | INTEGER FK → users | 会员 |
| fish_id | INTEGER FK → categories | 鱼种 |
| type | TEXT | target/caught/expert |
| UNIQUE | (user_id, fish_id, type) | |

### catch_records (钓获记录) ⭐ 三方联动核心

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | |
| user_id | INTEGER FK → users | 会员 |
| fish_id | INTEGER FK → categories | 鱼种 |
| fly_id | INTEGER FK → contents | 用的饵 |
| location | TEXT | 钓点 |
| weight | TEXT | 重量 |
| length | TEXT | 长度 |
| weather | TEXT | 天气 |
| notes | TEXT | 备注 |
| images | TEXT(JSON) | 照片 |
| catch_date | TEXT | 日期 |

### follows (关注)

| 字段 | 类型 |
|------|------|
| follower_id | INTEGER FK → users |
| following_id | INTEGER FK → users |
| UNIQUE | (follower_id, following_id) |

### points_log (积分流水)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | |
| user_id | INTEGER FK → users | |
| points | INTEGER | 变动量(+/-) |
| reason | TEXT | 原因 |
| ref_id | INTEGER | 关联ID |
| created_at | TEXT | |

---

## 业务表速查

| 表 | 说明 | 状态 |
|----|------|------|
| products | 商品 | ✓ |
| cart_items | 购物车 | ✓ |
| orders / order_items | 订单 | ✓ |
| addresses | 收货地址 | ✓ |
| product_reviews | 商品评价 | ✓ |
| guides | 导钓 | ✓ |
| events / event_participants | 活动/报名 | ✓ |
| groups_table / group_members | 群组/成员 | ✓ |
| likes / bookmarks / comments | 互动 | ✓ |
| tags / content_tags | 标签 | ✓ |
| notifications | 通知 | ✓ |
| course_enrollments | 课程报名 | ✓ |

---

## 积分规则

| 行为 | 积分 |
|------|------|
| 注册 | +100 |
| 发布文章 | +10 |
| 发布绑制教程 | +20 |
| 内容被点赞 | +1 |
| 课程报名 | +5 |
| 钓获记录 | +15 |
| 认证导钓 | +150 |
| 购买商品 | +金额÷10 |

---

## 数据库当前统计

| 指标 | 数值 |
|------|------|
| users | 1 (admin) |
| categories | 28 (5一级 + 23二级) |
| contents | 157 (155 wiki + 2 video) |
| fish_flies | 22 条关联 |
| catch_records | 2 条 |
