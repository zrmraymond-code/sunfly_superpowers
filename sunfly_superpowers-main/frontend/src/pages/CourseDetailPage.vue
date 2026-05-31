<template>
  <div class="course-detail" v-if="course">
    <PageHeader :title="course.title" :show-back="true" />
    <div class="video-area">
      <video v-if="course.preview_url" :src="course.preview_url" controls class="video-player"></video>
      <div v-else class="video-placeholder">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none"><polygon points="8,5 19,12 8,19" stroke="var(--text-dim)" stroke-width="2"/></svg>
      </div>
    </div>
    <div class="course-info">
      <h2>{{ course.title }}</h2>
      <div class="meta">
        <span class="badge" :class="course.is_free ? 'free' : 'paid'">{{ course.is_free ? '免费' : '¥' + course.price }}</span>
        <span>{{ course.enroll_count || 0 }}人学习</span>
      </div>
      <p class="desc">{{ course.description }}</p>
    </div>
    <div class="chapters" v-if="course.chapters">
      <h3>课程目录</h3>
      <div v-for="(ch, i) in course.chapters" :key="i" class="chapter-item">
        <span class="ch-index">{{ i + 1 }}</span>
        <span class="ch-title">{{ ch.title }}</span>
        <span class="ch-duration">{{ ch.duration || '' }}</span>
      </div>
    </div>
    <div class="enroll-bar">
      <button class="enroll-btn" @click="handleEnroll">{{ course.is_free ? '开始学习' : '立即购买 ¥' + course.price }}</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getCourse, enrollCourse } from '../api/courses.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const router = useRouter();
const course = ref(null);

onMounted(async () => {
  const res = await getCourse(route.params.id);
  course.value = res.data.course;
});

async function handleEnroll() {
  await enrollCourse(course.value.id);
  router.push('/');
}
</script>

<style scoped>
.video-area { background: #000; }
.video-player { width: 100%; max-height: 300px; display: block; }
.video-placeholder { height: 200px; display: flex; align-items: center; justify-content: center; background: var(--surface-hover); }

.course-info { padding: var(--space-lg); background: var(--surface); }
.course-info h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); margin-bottom: var(--space-sm); }
.meta { display: flex; align-items: center; gap: var(--space-md); font-size: var(--text-sm); color: var(--text-muted); margin-bottom: var(--space-md); }
.badge { padding: 2px 10px; border-radius: 4px; font-size: var(--text-xs); font-weight: 600; color: #fff; }
.badge.free { background: var(--free-badge); }
.badge.paid { background: var(--price-color); }
.desc { font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--lh-normal); }

.chapters { padding: var(--space-lg); background: var(--surface); margin-top: var(--space-sm); }
.chapters h3 { font-size: var(--text-base); margin-bottom: var(--space-md); color: var(--text); }
.chapter-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) 0; border-bottom: 1px solid var(--border); font-size: var(--text-sm); }
.ch-index { width: 24px; height: 24px; border-radius: 50%; background: var(--accent-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: var(--text-xs); font-weight: 600; flex-shrink: 0; }
.ch-title { flex: 1; color: var(--text); }
.ch-duration { color: var(--text-dim); font-size: var(--text-xs); }

.enroll-bar { position: fixed; bottom: 0; left: 0; right: 0; padding: var(--space-sm) var(--space-lg); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-sm) + env(safe-area-inset-bottom)); }
.enroll-btn { width: 100%; padding: var(--space-md); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .enroll-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
