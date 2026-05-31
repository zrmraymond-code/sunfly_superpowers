# 用户系统 + 内容发布 设计文档

**日期**: 2026-05-14  
**状态**: 已确认  
**模块**: 模块一（共六模块）

---

## 1. 概述

构建飞钓社区平台的基础模块：用户系统 + 内容发布（类似抖音信息流）。这是整个平台的地基，后续课程、社群、活动、电商模块均依赖此模块。

**平台策略**: H5 独立站为主，通过 uni-app 编译同步到微信小程序。

---

## 2. 技术架构

| 层 | 技术 | 说明 |
|---|------|------|
| H5 前端 | Vue 3 + Vite + uni-app | 响应式设计，一套代码编译到 H5 + 微信小程序 |
| 管理后台 | Vue 3 + Vite | 独立应用，桌面端优先 |
| 后端 | Node.js + Express | REST API，JSON 响应 |
| 数据库 | SQLite | 独立部署，定期备份 |
| 文件存储 | OSS/CDN | 图片、视频独立存储，备份机制 |
| 认证 | JWT + 微信 OAuth + 手机验证码 | 双通道登录 |

### 部署要点

- SQLite 数据库文件和文件存储独立于应用部署
- 数据库和文件存储均需定期备份机制
- 备份策略：数据库定时 dump，文件存储增量同步

### 应用边界

```
H5 前端 ──→ Node.js API ──→ SQLite (读写) + OSS (文件)
小程序 (uni-app 编译) ──→ 同一 API
管理后台 ──→ 同一 API (管理员权限)
```

---

## 3. 功能规格

### 3.1 用户系统

#### 认证
- **微信 OAuth 登录**: 通过微信开放平台，获取 unionid，H5 和小程序用户打通
- **手机号登录**: 短信验证码，60 秒发送间隔限制
- **微信登录后提示绑定手机号**: 未绑定手机号的微信用户，引导绑定
- **JWT 令牌管理**: 访问令牌 + 刷新令牌，过期自动续期

#### 角色与权限

| 角色 | 权限 |
|------|------|
| 普通用户 (user) | 浏览、评论、点赞、收藏、发布内容（需审核）、分享 |
| 认证创作者 (creator) | 普通用户权限 + 加 V 标识 + 内容获推荐权重 1.5x |
| 管理员 (admin) | 创作者权限 + 内容审核 + 用户管理 + 角色变更 + 标签管理 |

#### 用户资料
- 昵称、头像、简介
- 角色标识（普通/认证 V/管理员）
- 申请认证入口（提交认证材料，管理员审核）

### 3.2 内容发布（信息流）

#### 信息流
- **模式**: 纯推荐流，大图卡片无限下滑
- **卡片内容**: 封面图 + 标题 + 作者昵称 + 浏览量
- **推荐算法 V1**: 规则化，非 ML
  - 时间衰减：新内容更高初始权重
  - 互动热度：点赞/收藏/评论数加权
  - 认证作者加成：1.5x 权重
  - 用户标签偏好：根据历史行为匹配内容标签
  - 已看过去重
  - 每页 20 条
- **V2 升级路径**: 协同过滤或内容 Embedding 相似度推荐

#### 内容类型
- 图文（article）: 标题 + 正文（轻量或富文本）
- 短视频（video）: 标题 + 视频文件 + 可选正文

#### 内容编辑器
- **默认轻量模式**: 标题 + 正文 + 图片/视频上传
- **可切换富文本模式**: 标题层级、加粗、引用、图文混排
- body 字段以 JSON 格式存储，兼容两种模式

#### 内容发布与审核
- 所有注册用户可发布，提交后状态为 `pending`
- 管理员在后台审核：通过 → `published`，拒绝 → `rejected`（附原因）
- 审核结果通知作者
- 作者可修改被拒内容后重新提交

#### 互动功能
- **点赞**: 点赞/取消点赞（toggle），实时更新 count
- **收藏**: 收藏/取消收藏，收藏列表在个人主页可见
- **评论**: 支持一级评论和回复（parent_id），按时间排序
- **分享**: 分享到微信好友/朋友圈，生成分享卡片（标题+封面+简介）
- **浏览**: 进入详情页即计一次浏览

#### 发现页
- 标签分类入口（钓技、装备、钓点、物种、绑制等）
- 搜索：关键词全文搜索
- 热门话题标签

### 3.3 通知系统
- 互动通知：点赞、评论、关注
- 审核通知：审核通过/拒绝
- 未读红点提示

---

## 4. 数据模型

### users
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 主键 |
| wechat_unionid | TEXT UNIQUE | 微信开放平台 unionid |
| phone | TEXT UNIQUE | 手机号 |
| nickname | TEXT | 昵称 |
| avatar | TEXT | 头像 URL |
| role | TEXT | user / creator / admin |
| bio | TEXT | 个人简介 |
| verified_at | TEXT | 认证通过时间 |
| created_at | TEXT | 创建时间 |
| updated_at | TEXT | 更新时间 |

### contents
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 主键 |
| user_id | INTEGER FK | 作者 |
| title | TEXT | 标题 |
| body | TEXT (JSON) | 内容体（JSON 格式，兼容轻量/富文本） |
| type | TEXT | article / video |
| cover_image | TEXT | 封面图 URL |
| video_url | TEXT | 视频 URL（article 可空） |
| status | TEXT | draft / pending / published / rejected |
| reviewed_by | INTEGER FK | 审核人 |
| reviewed_at | TEXT | 审核时间 |
| reject_reason | TEXT | 拒绝原因 |
| view_count | INTEGER | 浏览量 |
| like_count | INTEGER | 点赞数（冗余） |
| bookmark_count | INTEGER | 收藏数（冗余） |
| comment_count | INTEGER | 评论数（冗余） |
| created_at | TEXT | 创建时间 |
| updated_at | TEXT | 更新时间 |

### likes / bookmarks / comments
- **likes**: id, user_id, content_id, created_at（联合唯一 user_id + content_id）
- **bookmarks**: id, user_id, content_id, created_at（联合唯一 user_id + content_id）
- **comments**: id, user_id, content_id, parent_id (nullable), body, created_at

### tags / content_tags / notifications / review_logs
- **tags**: id, name, created_at
- **content_tags**: content_id, tag_id（多对多）
- **notifications**: id, user_id, type, content_id, from_user_id, is_read, created_at
- **review_logs**: id, content_id, reviewer_id, action, reason, created_at

---

## 5. API 端点

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login/wechat | 微信 OAuth 登录 |
| POST | /api/auth/login/phone | 手机验证码登录 |
| POST | /api/auth/send-code | 发送短信验证码 |
| POST | /api/auth/bind-phone | 绑定手机号 |
| POST | /api/auth/refresh | 刷新 JWT |

### 内容
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/feed | 推荐信息流（分页，20条/页） |
| GET | /api/contents/:id | 内容详情 |
| POST | /api/contents | 创建内容 |
| PUT | /api/contents/:id | 编辑内容 |
| POST | /api/contents/:id/like | 点赞/取消 |
| POST | /api/contents/:id/bookmark | 收藏/取消 |
| GET | /api/contents/:id/comments | 评论列表 |
| POST | /api/contents/:id/comments | 发表评论 |

### 用户
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users/:id | 用户主页 |
| GET | /api/users/me | 当前用户信息 |
| PUT | /api/users/me | 更新个人信息 |
| GET | /api/users/me/contents | 我的发布列表 |
| GET | /api/users/me/bookmarks | 我的收藏列表 |

### 管理后台
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/admin/review | 待审内容列表 |
| POST | /api/admin/review/:id | 审核操作（通过/拒绝） |
| GET | /api/admin/users | 用户列表 |
| PUT | /api/admin/users/:id/role | 角色变更 |
| POST | /api/admin/users/:id/ban | 封禁/解封 |
| GET | /api/admin/stats | 数据概览 |

### 通用
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/tags | 标签列表 |
| GET | /api/notifications | 通知列表 |
| PUT | /api/notifications/read-all | 全部已读 |
| GET | /api/search | 搜索内容 |
| POST | /api/upload | 上传文件 |

---

## 6. 安全设计

- 所有 API（除登录和发送验证码外）需 JWT 验证
- 验证码发送频率限制：同一手机号 60 秒内只能发送一次
- 管理后台 API 需 admin 角色权限校验
- 用户输入全部参数化查询，防 SQL 注入
- 上传文件限制：图片 ≤ 10MB，视频 ≤ 100MB，仅允许常见格式
- CORS 配置仅允许本站域名
- 敏感信息（JWT secret、微信 AppSecret）存环境变量，不提交代码

---

## 7. 不在本期范围

- 课程体系（模块二）
- 社群/微信群管理（模块三）
- 导钓匹配 + 线下活动（模块四）
- 电商模块（模块五）
- 内容付费/打赏
- ML 推荐模型（V2）
- 国际化/多语言

---

## 8. 确认的决策汇总

| # | 决策 | 选项 |
|---|------|------|
| 1 | 平台策略 | H5 独立站为主，同步微信小程序 |
| 2 | 登录方式 | 微信 OAuth + 手机验证码双通道 |
| 3 | 内容类型 | 图文 + 短视频混合 |
| 4 | 信息流 | 纯推荐流（抖音风格） |
| 5 | 发布审核 | 全员可发，先审后发 |
| 6 | 编辑器 | 轻量为主 + 富文本可选 |
| 7 | 用户角色 | 普通用户 + 认证创作者 + 管理员 |
| 8 | 互动 | 点赞 + 收藏 + 评论 + 分享 |
