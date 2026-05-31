<template>
  <div class="knowledge-page" v-if="category">
    <PageHeader :title="category.name" :show-back="true" />
    <div class="cat-cover" v-if="category.cover_image">
      <img :src="category.cover_image" class="cover-img" />
    </div>
    <div class="sub-tabs" v-if="category.children?.length">
      <button :class="{ active: !activeChild }" @click="activeChild = null">全部</button>
      <button v-for="c in category.children" :key="c.id" :class="{ active: activeChild === c.id }" @click="activeChild = c.id">{{ c.name }}</button>
    </div>
    <div class="content-grid" v-if="contents.length">
      <FeedCard v-for="item in contents" :key="item.id" :item="item" />
    </div>
    <LoadingSkeleton v-if="loading" mode="card" :count="4" />
    <EmptyState v-if="!loading && !contents.length" icon="content" message="该分类暂无内容" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getCategory, getCategoryContents } from '../api/categories.js';
import FeedCard from '../components/FeedCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const category = ref(null);
const contents = ref([]);
const activeChild = ref(null);
const loading = ref(true);

async function loadData() {
  loading.value = true;
  const id = activeChild.value || route.params.id;
  const contRes = await getCategoryContents(id);
  contents.value = contRes.data.contents;
  loading.value = false;
}

onMounted(async () => {
  const catRes = await getCategory(route.params.id);
  category.value = catRes.data.category;
  loadData();
});

watch(activeChild, loadData);
</script>

<style scoped>
.sub-tabs { display: flex; gap: var(--space-sm); padding: var(--space-md) var(--page-padding); background: var(--surface); overflow-x: auto; white-space: nowrap; }
.sub-tabs button { padding: 6px var(--space-md); border: 1px solid var(--border); border-radius: 16px; background: none; font-size: var(--text-sm); color: var(--text-muted); cursor: pointer; flex-shrink: 0; }
.sub-tabs button.active { background: var(--accent); color: var(--primary-dark); border-color: var(--accent); font-weight: 600; }
.content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
@media (max-width: 480px) { .content-grid { grid-template-columns: 1fr; } }
.cat-cover { background: var(--surface); }
.cover-img { width: 100%; max-height: 160px; object-fit: cover; }
</style>
