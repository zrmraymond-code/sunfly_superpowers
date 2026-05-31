<template>
  <div class="course-list-page">
    <PageHeader title="课程" :show-logo="true">
      <template #actions>
        <button class="filter-btn" @click="freeOnly = !freeOnly">{{ freeOnly ? '全部' : '免费' }}</button>
      </template>
    </PageHeader>
    <div class="tabs">
      <button v-for="t in ['全部', '入门', '进阶', '实战']" :key="t" :class="{ active: category === t }" @click="category = t">{{ t }}</button>
    </div>
    <LoadingSkeleton v-if="loading" mode="card" :count="4" />
    <div v-else class="course-grid">
      <CourseCard v-for="c in courses" :key="c.id" :course="c" />
    </div>
    <EmptyState v-if="!loading && !courses.length" icon="content" message="暂无课程" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getCourses } from '../api/courses.js';
import CourseCard from '../components/CourseCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const courses = ref([]);
const loading = ref(true);
const category = ref('全部');
const freeOnly = ref(false);

onMounted(async () => {
  const res = await getCourses({ category: category.value, free: freeOnly.value });
  courses.value = res.data.courses;
  loading.value = false;
});
</script>

<style scoped>
.filter-btn { background: none; border: 1px solid var(--border); padding: 4px 12px; border-radius: 14px; font-size: var(--text-xs); cursor: pointer; color: var(--primary); }
.tabs { display: flex; gap: 0; padding: 0 var(--page-padding); background: var(--surface); }
.tabs button { flex: 1; padding: var(--space-md); border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); }
.tabs button.active { border-bottom-color: var(--primary); color: var(--primary); }
.course-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
@media (max-width: 480px) { .course-grid { grid-template-columns: 1fr; } }
</style>
