<template>
  <div class="shop-page">
    <PageHeader title="商城" :show-logo="true">
      <template #actions>
        <button class="cart-icon" @click="$router.push('/cart')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="var(--text)" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </template>
    </PageHeader>
    <LoadingSkeleton v-if="loading" mode="card" :count="6" />
    <div v-else class="product-grid">
      <ProductCard v-for="p in products" :key="p.id" :product="p" @add-cart="handleAddCart" />
    </div>
    <EmptyState v-if="!loading && !products.length" icon="content" message="暂无商品" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getProducts, addToCart } from '../api/shop.js';
import ProductCard from '../components/ProductCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const products = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await getProducts();
  products.value = res.data.products;
  loading.value = false;
});

async function handleAddCart(productId) {
  await addToCart(productId);
  toast('已加入购物车');
}
</script>

<style scoped>
.cart-icon { background: none; border: none; cursor: pointer; padding: 4px; display: flex; }
.product-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--section-gap); padding: var(--section-gap) var(--page-padding); }
@media (max-width: 480px) { .product-grid { grid-template-columns: 1fr; } }
</style>
