<template>
  <div class="review-page">
    <h2>内容审核</h2>
    <div class="tabs">
      <button :class="{ active: filter === 'pending' }" @click="load('pending')">待审核</button>
      <button :class="{ active: filter === 'published' }" @click="load('published')">已通过</button>
      <button :class="{ active: filter === 'rejected' }" @click="load('rejected')">已拒绝</button>
    </div>
    <table>
      <thead><tr><th>ID</th><th>标题</th><th>作者</th><th>时间</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="c in contents" :key="c.id">
          <td>{{ c.id }}</td><td>{{ c.title }}</td><td>{{ c.author_nickname }}</td><td>{{ c.created_at }}</td>
          <td><router-link :to="`/review/${c.id}`">查看</router-link></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getReviewList } from '../api/admin.js';
const contents = ref([]);
const filter = ref('pending');
async function load(status) { filter.value = status; const r = await getReviewList(status); contents.value = r.data.contents; }
onMounted(() => load('pending'));
</script>

<style scoped>
h2 { color: var(--text); margin-bottom: 8px; }
.tabs { display: flex; gap: 8px; margin: 16px 0; }
.tabs button { padding: 6px 16px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); color: var(--text-muted); cursor: pointer; transition: 0.2s; }
.tabs button.active { background: var(--primary); color: #fff; border-color: var(--primary); }
table { width: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text); }
th { background: var(--surface-hover); font-weight: 600; color: var(--text-secondary); }
tr:hover td { background: var(--surface-hover); }
a { color: var(--primary-light); }
</style>
