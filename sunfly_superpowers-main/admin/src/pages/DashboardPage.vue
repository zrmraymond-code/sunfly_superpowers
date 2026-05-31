<template>
  <div class="dashboard">
    <h2>数据概览</h2>
    <div class="stat-grid">
      <div class="stat-card"><div class="num">{{ stats.total_users }}</div><div class="label">总用户数</div></div>
      <div class="stat-card"><div class="num">{{ stats.total_contents }}</div><div class="label">总内容数</div></div>
      <div class="stat-card"><div class="num">{{ stats.published_contents }}</div><div class="label">已发布</div></div>
      <div class="stat-card warning"><div class="num">{{ stats.pending_review }}</div><div class="label">待审核</div></div>
      <div class="stat-card"><div class="num">{{ stats.total_likes }}</div><div class="label">总点赞数</div></div>
      <div class="stat-card"><div class="num">{{ stats.total_comments }}</div><div class="label">总评论数</div></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getStats } from '../api/admin.js';
const stats = ref({});
onMounted(async () => { const r = await getStats(); stats.value = r.data.stats; });
</script>

<style scoped>
h2 { color: var(--text); margin-bottom: 8px; }
.stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 20px; }
.stat-card { background: var(--surface); border: 1px solid var(--border); padding: 20px; border-radius: var(--radius); text-align: center; }
.stat-card.warning { border-color: var(--warning); box-shadow: 0 0 12px rgba(212, 152, 58, 0.15); }
.num { font-size: 28px; font-weight: 700; color: var(--primary); }
.stat-card.warning .num { color: var(--warning); }
.label { color: var(--text-muted); font-size: 13px; margin-top: 4px; }
</style>
