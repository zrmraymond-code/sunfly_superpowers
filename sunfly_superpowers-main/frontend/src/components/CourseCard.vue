<template>
  <div class="course-card" @click="$router.push(`/courses/${course.id}`)">
    <div class="cover">
      <img :src="course.cover_image" :alt="course.title" loading="lazy" />
      <span class="badge" :class="course.is_free ? 'free' : 'paid'">{{ course.is_free ? '免费' : price }}</span>
    </div>
    <div class="info">
      <h3>{{ course.title }}</h3>
      <div class="meta">
        <span class="author">{{ course.author_nickname }}</span>
        <span class="count">{{ course.enroll_count || 0 }}人学习</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ course: { type: Object, required: true } });
const price = computed(() => props.course.price ? `¥${props.course.price}` : '¥99');
</script>

<style scoped>
.course-card { background: var(--surface); border-radius: var(--radius); overflow: hidden; cursor: pointer; transition: transform 0.15s; box-shadow: var(--shadow); }
.course-card:active { transform: scale(0.97); }
.cover { position: relative; width: 100%; padding-top: 56.25%; background: var(--surface-hover); }
.cover img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.badge { position: absolute; top: 8px; right: 8px; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; color: #fff; }
.badge.free { background: var(--free-badge); }
.badge.paid { background: var(--price-color); }
.info { padding: 10px 12px 12px; }
.info h3 { font-size: var(--text-sm); font-weight: 500; margin-bottom: 6px; color: var(--text); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: var(--lh-tight); }
.meta { display: flex; justify-content: space-between; font-size: var(--text-xs); color: var(--text-muted); }
</style>
