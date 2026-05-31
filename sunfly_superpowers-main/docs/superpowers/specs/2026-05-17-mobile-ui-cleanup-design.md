# Full Product UI Design — 6 Modules + PC/Mobile Responsive

## Problem

App only has partial knowledge base and user system. Need to build out all 6 core modules with proper PC (sidebar) and mobile (tab bar) layouts.

## Core Modules

1. **知识库** — content feed like Douyin (images + title, click to detail)
2. **课程体系** — free and paid video courses
3. **社群功能** — WeChat group management + AI knowledge support + guide/events
4. **导钓/线下活动** — local guide booking + fishing meetup events (merged into 社群)
5. **电商模块** — product listings, cart, orders (like Taobao)
6. **用户系统** — connects all modules

## Navigation

### Mobile (bottom TabBar, 5 tabs)

```
首页 | 课程 | 商城 | 社群 | 我的
```

- No center "+" button
- Publish button: top-right of HomePage header
- Search: top search bar on HomePage
- 导钓/线下活动: secondary tab inside 社群 page

### PC (sidebar + content, breakpoint 768px)

```
┌──────────┬─────────────────────┐
│  LOGO    │  Header / Search     │
│──────────│─────────────────────│
│ 知识库    │                     │
│ 课程      │   Main Content      │
│ 商城      │                     │
│ 社群      │                     │
│  导钓/活动 │                     │
│ 我的      │                     │
│──────────│                     │
│ 退出登录   │                     │
└──────────┴─────────────────────┘
```

- Sidebar width: 220px, collapsible to 64px (icon-only mode)
- Sidebar hides on mobile, TabBar shows
- LoginPage: always full-screen, no sidebar/tabbar

## Page Inventory (18 pages)

### Module 1 — 知识库 (4 pages)

| Page | Route | Description |
|------|-------|-------------|
| HomePage | `/` | Feed: featured card + 2-col grid. Publish button top-right. Search bar top |
| ContentDetailPage | `/content/:id` | Full article/video. SVG action bar. Fixed comment input bottom |
| PublishPage | `/publish` | Content editor (text + images) |
| SearchPage | `/search` | Search input + ListCard results |

### Module 2 — 课程 (2 pages)

| Page | Route | Description |
|------|-------|-------------|
| CourseListPage | `/courses` | Course grid: cover + title + free/paid badge + price tag |
| CourseDetailPage | `/courses/:id` | Video player + course info + chapter list + enroll button |

### Module 3 — 商城 (3 pages)

| Page | Route | Description |
|------|-------|-------------|
| ShopPage | `/shop` | Product grid: image + title + price + add-to-cart |
| ProductDetailPage | `/shop/:id` | Product images + description + buy button + reviews |
| CartPage | `/cart` | Cart list + quantity controls + checkout |

### Module 4 — 社群 (3 pages)

| Page | Route | Description |
|------|-------|-------------|
| CommunityPage | `/community` | 3 tabs: Groups / Guides / Events |
| GuideDetailPage | `/guide/:id` | Guide profile + rating + booking button |
| EventDetailPage | `/event/:id` | Event info + participant list + join button |

### Module 5 — 用户系统 (4 pages)

| Page | Route | Description |
|------|-------|-------------|
| ProfilePage | `/profile` | Avatar + stats + tabs (contents/bookmarks) + order entry |
| UserPage | `/user/:id` | Other user profile + follow button |
| LoginPage | `/login` | Login/register (unique layout, no sidebar/tabbar) |
| NotificationPage | `/notifications` | Notification list with type-specific SVG icons |

### Module 6 — 订单 (2 pages)

| Page | Route | Description |
|------|-------|-------------|
| OrderListPage | `/orders` | Order history with status badges |
| OrderDetailPage | `/orders/:id` | Order details + payment status |

## Shared Components

### New Components

| Component | Purpose | Used By |
|-----------|---------|---------|
| `PageHeader.vue` | Mobile top bar (back, title, actions). Props: variant, title, showBack, showLogo. Slot: actions | All pages except LoginPage |
| `Sidebar.vue` | PC sidebar navigation (desktop only, hidden < 768px). Props: collapsed. Shows all 6 module links + logout | App.vue |
| `LoadingSkeleton.vue` | Skeleton placeholder. Props: type (card/list/detail/course/product), count | All data-fetching pages |
| `EmptyState.vue` | Icon + message + optional action. Props: icon, message, actionLabel. Emits: action | Pages with empty data |
| `ListCard.vue` | Horizontal card (left thumbnail 80px + right info). Props: item | Search, Profile, User |
| `CourseCard.vue` | Course grid item (cover + title + price badge). Props: course | CourseList |
| `ProductCard.vue` | Product grid item (image + title + price + add-to-cart). Props: product | Shop |

### Redesigned Components

| Component | Changes |
|-----------|---------|
| `FeedCard.vue` | Keep dual-mode (featured + grid). Polish spacing |
| `TabBar.vue` | 5 tabs (首页/课程/商城/社群/我的), no center button |

### Kept Components

| Component | Notes |
|-----------|-------|
| `CommentList.vue` | Keep as-is |
| `ContentEditor.vue` | Keep as-is |

## Responsive Layout (App.vue)

```
Mobile (< 768px):
  <router-view />
  <TabBar />  (fixed bottom)

Desktop (>= 768px):
  <Sidebar />  (fixed left)
  <main class="pc-content">
    <router-view />
  </main>

LoginPage: always full-screen, no sidebar/tabbar
```

## Design Tokens (theme.css additions)

```css
/* Responsive */
--sidebar-width: 220px;
--sidebar-collapsed: 64px;
--mobile-breakpoint: 768px;

/* PC content */
--pc-max-width: 960px;
--pc-content-padding: 32px;

/* Course/Product cards */
--price-color: #FF4D4F;
--free-badge: #52C41A;
--paid-badge: #FAAD14;
```

## Layout Rules

### Spacing

- Mobile horizontal padding: 16px
- PC content padding: 32px
- Section gaps: 12px
- Card internal padding: 12px
- Tab bar height: 56px + safe area
- Sidebar: 220px / 64px collapsed

### Touch Targets

- All interactive elements: minimum 44px
- Action bar buttons: 48px height
- List items: minimum 72px with 12px padding

### Typography

| Role | Size | Weight |
|------|------|--------|
| Page title | 18px | semibold |
| Section heading | 16px | medium |
| Card title | 14px | medium |
| Body text | 15px | regular, line-height 1.6 |
| Meta text | 12px | regular, muted |
| Price | 16px | bold, --price-color |
| Timestamps | 11px | dim |

### Images

- Cover images: object-fit cover, lazy loading
- Avatars: border-radius 50%, fallback to placeholder SVG
- ListCard thumbnails: 80x80px
- Product images: square, 1:1 ratio
- Course covers: 16:9 ratio
