<template>
  <div class="admin-products">
    <PageHeader title="商品管理" :show-back="true">
      <template #actions>
        <button class="add-btn" @click="$router.push('/shop-admin/products/new')">+ 新建</button>
      </template>
    </PageHeader>
    <div class="product-list" v-if="products.length">
      <div v-for="p in products" :key="p.id" class="prod-item" @click="$router.push(`/shop-admin/products/${p.id}`)">
        <img :src="p.image || firstImage(p.images)" class="prod-img" />
        <div class="prod-info">
          <div class="prod-title">{{ p.title }}</div>
          <div class="prod-meta">¥{{ p.price }} · 库存 {{ p.stock }} · {{ productStatusText(p.status) }}</div>
        </div>
      </div>
    </div>
    <EmptyState v-else icon="content" message="暂无商品" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { adminGetProducts } from '../api/shopAdmin.js';
import PageHeader from '../components/PageHeader.vue';
import EmptyState from '../components/EmptyState.vue';
import { firstImage } from '../utils/safeParse.js';
import { productStatusText } from '../utils/status.js';

const products = ref([]);
onMounted(async () => { const res = await adminGetProducts(); products.value = res.data.products; });
</script>

<style scoped>
.add-btn { background: var(--primary); color: #fff; border: none; padding: 6px 14px; border-radius: 16px; font-size: var(--text-xs); cursor: pointer; }
.prod-item { display: flex; gap: 12px; padding: 12px var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.prod-img { width: 72px; height: 72px; border-radius: 4px; object-fit: cover; flex-shrink: 0; background: var(--surface-hover); }
.prod-info { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.prod-title { font-size: var(--text-sm); font-weight: 500; color: var(--text); margin-bottom: 4px; }
.prod-meta { font-size: var(--text-xs); color: var(--text-muted); }
</style>
