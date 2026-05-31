<template>
  <div class="search-page">
    <PageHeader :show-back="true">
      <input v-model="query" @keyup.enter="search" placeholder="搜索文章、视频..." autofocus class="search-input" />
      <template #actions>
        <button class="search-btn" @click="search">搜索</button>
      </template>
    </PageHeader>

    <div class="result-info" v-if="searched && !loading">
      <span v-if="total > 0">找到 {{ total }} 条结果</span>
      <span v-else>未找到相关内容</span>
    </div>

    <LoadingSkeleton v-if="loading" mode="card" :count="6" />
    <div class="result-grid" v-if="!loading && results.length">
      <FeedCard v-for="item in results" :key="item.id" :item="item" />
    </div>
    <EmptyState v-if="searched && !loading && !results.length" icon="search" message="换个关键词试试" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { searchContents } from '../api/contents.js';
import FeedCard from '../components/FeedCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const query = ref('');
const results = ref([]);
const total = ref(0);
const searched = ref(false);
const loading = ref(false);

async function search() {
  if (!query.value.trim()) return;
  loading.value = true;
  const res = await searchContents(query.value);
  results.value = res.data.contents;
  total.value = res.data.total || 0;
  searched.value = true;
  loading.value = false;
}
</script>

<style scoped>
.search-input { flex: 1; padding: 10px var(--space-md); border: 1px solid var(--border); border-radius: var(--radius); font-size: var(--text-base); outline: none; background: var(--bg); color: var(--text); }
.search-input:focus { border-color: var(--accent); }
.search-input::placeholder { color: var(--text-dim); }
.search-btn { background: none; border: none; color: var(--accent); font-size: var(--text-base); font-weight: 600; cursor: pointer; white-space: nowrap; }
.result-info { padding: var(--space-md) var(--page-padding); font-size: var(--text-sm); color: var(--text-muted); }
.result-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: 0 var(--page-padding); }
@media (max-width: 480px) { .result-grid { grid-template-columns: 1fr; } }
</style>
