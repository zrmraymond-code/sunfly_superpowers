<template>
  <div class="home-page">
    <!-- Hero carousel -->
    <div class="hero-carousel" v-if="carousel.length" @touchstart="touchStart" @touchend="touchEnd">
      <div class="carousel-track" :style="{ transform: 'translateX(' + (-currentSlide * 100) + '%)' }">
        <div v-for="(slide, i) in carousel" :key="i" class="carousel-slide" @click="$router.push(slide.link)">
          <img :src="slide.image" class="slide-bg" />
          <div class="slide-overlay">
            <span class="slide-tag">{{ slide.tag }}</span>
            <h2 class="slide-title">{{ slide.title }}</h2>
            <p class="slide-sub">{{ slide.sub }}</p>
          </div>
        </div>
      </div>
      <div class="carousel-dots">
        <span v-for="(_, i) in carousel" :key="i" class="dot" :class="{ active: i === currentSlide }" @click="currentSlide = i"></span>
      </div>
    </div>

    <header class="app-header">
      <PageHeader variant="dark" :show-logo="true">
        <nav class="header-tabs">
          <span v-for="tab in headerTabs" :key="tab" class="header-tab" :class="{ active: activeTab === tab }" @click="switchTab(tab)">{{ tab }}</span>
        </nav>
        <template #actions>
          <button class="header-icon-btn" @click="$router.push('/publish')">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
          <button class="header-icon-btn" @click="$router.push('/search')">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#fff" stroke-width="2"/><path d="M16 16l4 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </template>
      </PageHeader>
    </header>

    <div class="feed-content">
      <template v-if="activeTab === '推荐'">
        <div class="feed-grid">
          <FeedCard v-for="item in feedItems" :key="item.id" :item="item" />
        </div>
        <LoadingSkeleton v-if="feedLoading" mode="card" :count="4" />
        <EmptyState v-if="feedFinished && feedItems.length === 0" icon="content" message="暂无内容" />
        <div v-if="feedFinished && feedItems.length > 0" class="finished">— 已经到底了 —</div>
      </template>

      <template v-if="activeTab === '对象鱼'">
        <div class="fish-grid" v-if="fishList.length">
          <div v-for="fish in fishList" :key="fish.id" class="fish-card" @click="$router.push('/fish/' + fish.id)">
            <img v-if="fish.cover_image" :src="fish.cover_image" class="fish-thumb" />
            <div v-else class="fish-icon">{{ fish.name[0] }}</div>
            <div class="fish-name">{{ fish.name }}</div>
            <div class="fish-desc-mini" v-if="fish.description">{{ fish.description.substring(0, 12) }}…</div>
          </div>
        </div>
        <LoadingSkeleton v-if="tabLoading" mode="list" :count="4" />
        <EmptyState v-if="!tabLoading && !fishList.length" icon="search" message="暂无鱼种数据" />
      </template>

      <template v-if="activeTab === '抛投课堂'">
        <div class="course-list" v-if="courses.length">
          <CourseCard v-for="c in courses" :key="c.id" :course="c" />
        </div>
        <LoadingSkeleton v-if="tabLoading" mode="card" :count="3" />
        <EmptyState v-if="!tabLoading && !courses.length" icon="content" message="暂无课程" />
      </template>

      <template v-if="activeTab === '知识'">
        <div class="wiki-cards" v-if="wikiCategories.length">
          <div v-for="w in wikiCategories" :key="w.id" class="wiki-entry" @click="$router.push('/knowledge/' + w.id)">
            <img v-if="w.cover_image" :src="w.cover_image" class="wiki-thumb" />
            <div v-else class="wiki-icon">{{ w.name[0] }}</div>
            <div class="wiki-info">
              <div class="wiki-name">{{ w.name }}</div>
              <div class="wiki-count">{{ w.children?.length || 0 }} 个分类</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
        </div>
        <LoadingSkeleton v-if="tabLoading" mode="list" :count="3" />
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import FeedCard from '../components/FeedCard.vue';
import CourseCard from '../components/CourseCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { getFeed } from '../api/contents.js';
import { getCategories } from '../api/categories.js';
import { getCourses } from '../api/courses.js';

const headerTabs = ['推荐', '对象鱼', '抛投课堂', '知识'];
const activeTab = ref('推荐');

// Feed
const feedItems = ref([]);
const feedLoading = ref(false);
const feedFinished = ref(false);
const feedPage = ref(1);

async function loadFeed() {
  feedLoading.value = true;
  const res = await getFeed({ page: feedPage.value });
  const newItems = res.data.contents || [];
  if (feedPage.value === 1) feedItems.value = newItems;
  else feedItems.value.push(...newItems);
  feedFinished.value = newItems.length < 20;
  feedLoading.value = false;
}

// Carousel
const carousel = ref([]);
const currentSlide = ref(0);
let carouselTimer = null;

async function buildCarousel(fishFromApi, coursesFromApi, articlesFromApi) {
  try {
    const fish = fishFromApi || [];
    const courses = coursesFromApi || [];
    const articles = articlesFromApi || [];

    const slides = [];

    // Top fish
    if (fish.length) {
      slides.push({
        image: fish[0].cover_image || '/default-avatar.png',
        tag: '对象鱼',
        title: fish[0].name,
        sub: fish[0].description || '飞钓目标鱼种',
        link: '/fish/' + fish[0].id,
      });
    }
    // Top course
    if (courses.length) {
      slides.push({
        image: courses[0].cover_image || '/default-avatar.png',
        tag: '抛投课堂',
        title: courses[0].title,
        sub: (courses[0].is_free ? '免费' : '¥' + courses[0].price) + ' · ' + (courses[0].enroll_count || 0) + '人学习',
        link: '/courses/' + courses[0].id,
      });
    }
    // Top article
    const topArticle = articles.find(a => a.cover_image);
    if (topArticle) {
      slides.push({
        image: topArticle.cover_image,
        tag: '热门内容',
        title: topArticle.title,
        sub: (topArticle.author_nickname || '') + ' · ' + (topArticle.view_count || 0) + '次浏览',
        link: '/content/' + topArticle.id,
      });
    }
    // Knowledge
    slides.push({
      image: '/uploads/categories/tying.svg',
      tag: '绑制知识',
      title: '155篇飞钓绑制百科',
      sub: '干式毛钩 · 若虫 · 湿蝇 · 饰带',
      link: '/knowledge/3',
    });

    carousel.value = slides;
    if (slides.length > 1) carouselTimer = setInterval(() => { if (!document.hidden) currentSlide.value = (currentSlide.value + 1) % slides.length; }, 4000);
  } catch (e) { /* silent */ }
}

// Touch swipe
let touchX = 0;
function touchStart(e) { touchX = e.touches[0].clientX; }
function touchEnd(e) {
  const dx = touchX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 50) {
    currentSlide.value = (currentSlide.value + (dx > 0 ? 1 : -1) + carousel.value.length) % carousel.value.length;
  }
}

// Tabs
const fishList = ref([]);
const courses = ref([]);
const wikiCategories = ref([]);
const tabLoading = ref(false);

async function switchTab(tab) {
  activeTab.value = tab;
  if (tab === '推荐') return;
  tabLoading.value = true;
  try {
    if (tab === '对象鱼' && fishList.value.length) { tabLoading.value = false; return; }
    if (tab === '抛投课堂' && courses.value.length) { tabLoading.value = false; return; }
    if (tab === '知识' && wikiCategories.value.length) { tabLoading.value = false; return; }
    if (tab === '对象鱼') {
      const res = await getCategories({ type: 'fish' });
      fishList.value = res.data.categories?.[0]?.children || [];
    } else if (tab === '抛投课堂') {
      const res = await getCourses();
      courses.value = res.data.courses || [];
    } else if (tab === '知识') {
      const res = await getCategories({ type: 'wiki' });
      wikiCategories.value = res.data.categories || [];
    }
  } finally { tabLoading.value = false; }
}

function onScroll() {
  if (activeTab.value !== '推荐') return;
  if (feedFinished.value || feedLoading.value) return;
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) {
    feedPage.value++;
    loadFeed();
  }
}

onMounted(async () => {
  await loadFeed();
  const [fishRes, courseRes] = await Promise.all([
    getCategories({ type: 'fish' }),
    getCourses(),
  ]);
  fishList.value = fishRes.data.categories?.[0]?.children || [];
  courses.value = courseRes.data.courses || [];
  buildCarousel(fishList.value, courses.value, feedItems.value);
  window.addEventListener('scroll', onScroll);
});
onUnmounted(() => { window.removeEventListener('scroll', onScroll); clearInterval(carouselTimer); });
</script>

<style scoped>
/* Hero carousel */
.hero-carousel {
  position: relative; overflow: hidden; height: 170px; background: var(--header-bg);
}
.carousel-track {
  display: flex; transition: transform 0.4s ease; height: 100%;
}
.carousel-slide {
  min-width: 100%; position: relative; cursor: pointer;
}
.slide-bg {
  width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0;
}
.slide-overlay {
  position: absolute; bottom: 0; left: 0; right: 0;
  padding: var(--space-lg);
  background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
  color: #fff;
}
.slide-tag {
  display: inline-block; background: var(--accent); color: var(--primary-dark);
  font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: 10px; margin-bottom: 6px;
}
.slide-title { font-size: var(--text-lg); font-weight: 700; line-height: 1.3; }
.slide-sub { font-size: var(--text-xs); color: rgba(255,255,255,0.7); margin-top: 2px; }
.carousel-dots {
  position: absolute; bottom: 8px; right: 12px; display: flex; gap: 6px;
}
.dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.4); cursor: pointer; }
.dot.active { background: var(--accent); width: 16px; border-radius: 3px; }

/* Header */
.app-header { position: sticky; top: 0; z-index: 50; background: var(--header-bg); }
.header-tabs { display: flex; gap: 24px; align-items: center; }
.header-tab {
  color: rgba(255,255,255,0.6); font-size: 15px; font-weight: 500;
  cursor: pointer; padding: 4px 0; transition: color 0.2s; white-space: nowrap;
}
.header-tab.active { color: #fff; font-weight: 700; }
.header-tab.active::after {
  content: ''; position: absolute; bottom: -2px; left: 50%;
  transform: translateX(-50%); width: 20px; height: 3px;
  background: var(--accent); border-radius: 2px;
}
.header-icon-btn { background: none; border: none; cursor: pointer; padding: 4px; display: flex; align-items: center; }

/* Feed */
.feed-content { padding: var(--section-gap) var(--page-padding) var(--space-sm); }
.feed-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); }
.finished { text-align: center; padding: var(--space-xl); color: var(--text-dim); font-size: var(--text-xs); }

/* Fish */
.fish-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-sm); }
@media (min-width: 400px) { .fish-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 768px) { .fish-grid { grid-template-columns: repeat(4, 1fr); gap: var(--space-md); } }
.fish-card {
  background: var(--surface); border-radius: var(--radius); padding: var(--space-md);
  text-align: center; cursor: pointer; box-shadow: var(--shadow);
}
.fish-card:active { transform: scale(0.97); }
.fish-icon {
  width: 48px; height: 48px; border-radius: var(--radius);
  background: var(--accent-light); color: var(--primary);
  display: inline-flex; align-items: center; justify-content: center;
  font-size: var(--text-base); font-weight: 600; margin-bottom: var(--space-xs);
}
.fish-thumb {
  width: 48px; height: 48px; border-radius: var(--radius);
  object-fit: cover; margin-bottom: var(--space-xs);
  border: 2px solid var(--accent);
}
.fish-name { font-size: var(--text-base); font-weight: 600; color: var(--text); }
.fish-desc-mini { font-size: var(--text-xs); color: var(--text-muted); margin-top: 2px; }

/* Wiki */
.wiki-cards { display: flex; flex-direction: column; }
.wiki-entry {
  display: flex; align-items: center; gap: var(--space-md);
  padding: var(--space-md) var(--page-padding); background: var(--surface);
  border-bottom: 1px solid var(--border-light); cursor: pointer;
}
.wiki-entry:last-child { border-bottom: none; }
.wiki-entry:active { background: var(--surface-hover); }
.wiki-icon {
  width: 44px; height: 44px; border-radius: var(--radius);
  background: var(--accent-light); color: var(--primary);
  display: flex; align-items: center; justify-content: center;
  font-size: var(--text-base); font-weight: 600; flex-shrink: 0;
}
.wiki-thumb { width: 44px; height: 44px; border-radius: var(--radius); object-fit: cover; flex-shrink: 0; }
.wiki-info { flex: 1; }
.wiki-name { font-size: var(--text-base); font-weight: 600; color: var(--text); }
.wiki-count { font-size: var(--text-xs); color: var(--text-muted); margin-top: 2px; }

.course-list { display: flex; flex-direction: column; gap: var(--space-md); }
@media (max-width: 480px) { .feed-grid { grid-template-columns: 1fr; } }
</style>
