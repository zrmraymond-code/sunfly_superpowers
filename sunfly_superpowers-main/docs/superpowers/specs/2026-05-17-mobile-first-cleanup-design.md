# Mobile-First UI Cleanup Design

**Date**: 2026-05-17
**Status**: Approved
**Scope**: All 9 frontend pages — visual polish + gap filling

---

## Problem

The app has inconsistent visual patterns across pages:
- Every page builds its own header differently (dark/white, logo position, back button style)
- FeedCard is designed for 2-column grid but used full-width on Search/Profile/User pages
- ContentDetailPage uses emoji icons (heart/bookmark/comment/share) while other pages use SVG
- No loading skeletons, empty states, or pull-to-refresh
- DiscoverPage and SearchPage are bare
- ProfilePage has minimal layout
- Spacing and font sizes are inconsistent (no design tokens)

## Approach

**Shared Component System (Approach A)**: Build reusable components that enforce consistency. Each page composes from shared building blocks instead of duplicating code.

---

## 1. Shared Components

### 1.1 PageHeader.vue

Unified page top bar replacing the 7 different header implementations.

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | `'dark' \| 'light'` | `'light'` | Dark for HomePage, light for all others |
| title | `string` | `''` | Page title text |
| showBack | `boolean` | `false` | Show back arrow button |
| showLogo | `boolean` | `false` | Show logo image |
| transparent | `boolean` | `false` | Transparent background |

**Slots:**
- `actions` — right-side content (search icon, cancel button, etc.)

**Visual specs:**
- Height: 48px
- Dark variant: `var(--header-bg)` background, white icons
- Light variant: `var(--surface)` background, `var(--text)` icons, bottom border
- Back button: left arrow SVG, calls `$router.back()`
- Logo: 28px rounded image
- Title: `var(--text-lg)` font size

**Pages using it:**
- HomePage: `variant="dark"`, `showLogo`, tabs in default slot
- ContentDetailPage: `showBack`, title
- DiscoverPage: `showLogo`, title="发现"
- SearchPage: `showBack`, search input in actions slot
- NotificationPage: `showLogo`, title="消息"
- PublishPage: `showBack`, title="发布内容"
- ProfilePage: `showLogo`, title="我"
- UserPage: `showBack`

### 1.2 LoadingSkeleton.vue

Animated placeholder shown during data loading.

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| mode | `'card' \| 'list'` | `'card'` | Grid card or horizontal list item |
| count | `number` | `4` | Number of skeleton items |

**Visual specs:**
- Card mode: mimics FeedCard — cover rectangle (133% padding-top) + title bar + meta bar
- List mode: horizontal — thumbnail square (48x48) + two text bars
- Animation: shimmer gradient sweep (`@keyframes shimmer`), 1.5s loop
- Color: `var(--surface-hover)` base, `var(--border-light)` shimmer highlight

### 1.3 EmptyState.vue

Friendly empty content message with icon and optional action.

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| icon | `string` | `'content'` | SVG icon name |
| message | `string` | `'暂无内容'` | Description text |
| action | `string` | `''` | Optional action button text |

**Events:**
- `action-click` — when action button is clicked

**Icon names:** `content`, `search`, `bell`, `bookmark`

**Visual specs:**
- Centered vertically, 40vh top padding
- Icon: 48px SVG, `var(--text-dim)` color
- Message: `var(--text-sm)`, `var(--text-muted)` color
- Action button: `var(--primary)` text, no background

### 1.4 ListCard.vue

Horizontal card for full-width list contexts (replaces FeedCard misuse).

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| item | `Object` | required | Content item object |

**Layout:**
```
┌──────────┬──────────────────┐
│ thumbnail│  title (2 lines) │
│  120x90  │  @author  ♥ 123  │
└──────────┴──────────────────┘
```

**Visual specs:**
- Thumbnail: 120px wide, 90px tall (4:3), `object-fit: cover`, rounded corners
- Info area: padding 12px, title `var(--text-sm)` clamped to 2 lines
- Meta row: author name + like count, `var(--text-xs)`
- Background: `var(--surface)`, bottom border divider
- Tap navigates to `/content/:id`

---

## 2. Existing Component Updates

### 2.1 FeedCard.vue

No structural changes. Minor cleanup:
- Ensure all icons are SVG (already done)
- Use spacing tokens instead of hardcoded pixel values

### 2.2 TabBar.vue

No structural changes. Minor cleanup:
- Use spacing tokens
- Ensure badge uses `var(--text-xs)` token

---

## 3. Page-by-Page Changes

### 3.1 HomePage

**Current**: Dark header, featured card + 2-column grid, infinite scroll.

**Changes**:
- Header uses `PageHeader` with `variant="dark"`, `showLogo`
- Tab navigation stays in header (custom slot content)
- Add `LoadingSkeleton` with `mode="card"` during initial load
- Add pull-to-refresh via updated `useInfiniteScroll`
- Add `EmptyState` if feed returns no items
- Spacing: use `var(--page-padding)` and `var(--section-gap)` tokens

### 3.2 ContentDetailPage

**Current**: White header with back+logo+title, emoji action buttons, comment list.

**Changes**:
- Header uses `PageHeader` with `showBack`, dynamic title
- Replace emoji action buttons (❤️🔖💬📤) with SVG icon buttons in styled action bar
- Add fixed comment input at bottom (textarea + send button, 56px height)
- Author row: larger avatar (48px), nickname, time, follow button (if not own content)
- Tags styled as rounded chips with `var(--accent-light)` background
- Action bar: 4 equal-width SVG buttons, active state in `var(--primary)`

### 3.3 DiscoverPage

**Current**: Bare page with search bar and tag grid.

**Changes**:
- Header uses `PageHeader` with `showLogo`, title="发现"
- Hot topics section: horizontal scrollable chip row (`overflow-x: auto`)
- Recommended users: horizontal scroll row of avatar circles (48px) + nicknames
- Popular content: 2-column grid using `FeedCard`
- `LoadingSkeleton` during load
- `EmptyState` if no content

### 3.4 SearchPage

**Current**: Header with logo + input + cancel, FeedCard list for results.

**Changes**:
- Header uses `PageHeader` with `showBack`, search input in actions slot
- Search history: chip row below input (click to re-search, X to delete)
- Results use `ListCard` instead of `FeedCard`
- `EmptyState` with `icon="search"` when no results
- `LoadingSkeleton` with `mode="list"` during search

### 3.5 ProfilePage

**Current**: Basic avatar + name + bio, content tabs, FeedCard list, logout button.

**Changes**:
- Header uses `PageHeader` with `showLogo`, title="我"
- Profile section: avatar (72px), nickname, bio, stats row (X条内容 | X粉丝 | X关注)
- Content tabs: styled as underline tabs, active in `var(--primary)`
- Content list uses `ListCard` instead of `FeedCard`
- Logout: moved to bottom as secondary text button, `var(--error)` color, no border
- `EmptyState` when tab has no content
- `LoadingSkeleton` during load

### 3.6 UserPage

**Current**: Back button + logo header, profile card, FeedCard list.

**Changes**:
- Header uses `PageHeader` with `showBack`
- Profile section: same layout as ProfilePage but with follow/unfollow button
- Content list uses `ListCard`
- `EmptyState` when no content
- `LoadingSkeleton` during load

### 3.7 NotificationPage

**Current**: Logo + title header, notification list with unread border.

**Changes**:
- Header uses `PageHeader` with `showLogo`, title="消息"
- Each notification gets a type icon: heart (like), speech bubble (comment), checkmark (review)
- Unread indicator stays (3px left border in `var(--primary)`)
- `EmptyState` with `icon="bell"` when no notifications

### 3.8 PublishPage

**Current**: Cancel + logo + title header, content editor.

**Changes**:
- Header uses `PageHeader` with `showBack`, title="发布内容"
- No other changes needed

### 3.9 LoginPage

**Current**: Back button, logo, tagline, login/register forms.

**Changes**: None. Already has unique layout that doesn't fit shared components.

---

## 4. Theme Tokens

Add to `theme.css`:

```css
/* Spacing scale */
--space-xs: 4px;
--space-sm: 8px;
--space-md: 12px;
--space-lg: 16px;
--space-xl: 24px;
--space-2xl: 32px;

/* Page layout */
--page-padding: var(--space-lg);
--section-gap: var(--space-md);
--card-padding: var(--space-md);
--card-radius: var(--radius);

/* Typography scale */
--text-xs: 11px;
--text-sm: 13px;
--text-base: 15px;
--text-lg: 17px;
--text-xl: 20px;

/* Line heights */
--lh-tight: 1.3;
--lh-normal: 1.5;
--lh-relaxed: 1.8;
```

All pages migrate from hardcoded values to these tokens during implementation.

---

## 5. Interaction Patterns

### 5.1 Skeleton Loading

- Show `LoadingSkeleton` immediately on page mount, before API call
- Hide skeleton when data arrives
- On HomePage infinite scroll: show 2 skeleton cards appended to grid while loading more

### 5.2 Pull-to-Refresh

- Only on HomePage and DiscoverPage
- Touch-based: pull down 60px triggers refresh spinner
- Uses updated `useInfiniteScroll.refresh()` method
- Implementation: CSS transform on pull, JS touch event handlers

### 5.3 Empty States

- Shown when data array is empty AND loading is false
- Each page uses appropriate icon and message
- Action button (where applicable) navigates to relevant page

### 5.4 Page Transitions

- Simple CSS fade on route change via App.vue
- No animation library
- `opacity` transition, 200ms duration

---

## Files Changed

| File | Action |
|------|--------|
| `src/theme.css` | Add spacing & typography tokens |
| `src/components/PageHeader.vue` | **New** |
| `src/components/LoadingSkeleton.vue` | **New** |
| `src/components/EmptyState.vue` | **New** |
| `src/components/ListCard.vue` | **New** |
| `src/components/FeedCard.vue` | Token migration |
| `src/components/TabBar.vue` | Token migration |
| `src/pages/HomePage.vue` | Use PageHeader, LoadingSkeleton, tokens |
| `src/pages/ContentDetailPage.vue` | Use PageHeader, SVG icons, comment input |
| `src/pages/DiscoverPage.vue` | Full content layout, PageHeader |
| `src/pages/SearchPage.vue` | Use PageHeader, ListCard, empty state |
| `src/pages/ProfilePage.vue` | Use PageHeader, stats, ListCard |
| `src/pages/UserPage.vue` | Use PageHeader, ListCard |
| `src/pages/NotificationPage.vue` | Use PageHeader, type icons |
| `src/pages/PublishPage.vue` | Use PageHeader |
| `src/composables/useInfiniteScroll.js` | Add refresh method |
| `src/App.vue` | Page transition CSS |

**No new dependencies.** Pure CSS + Vue components.
