<template>
  <div class="product-detail" v-if="product">
    <PageHeader :title="product.title" :show-back="true" />

    <!-- Multi-image carousel -->
    <ImageCarousel :images="productImages" />

    <!-- Price row -->
    <div class="info-section">
      <div class="price-row">
        <span class="price">¥{{ product.price }}</span>
        <span v-if="product.original_price && product.original_price > product.price" class="original-price">¥{{ product.original_price }}</span>
        <span v-if="product.sales_count" class="sales">已售 {{ product.sales_count }}</span>
      </div>

      <!-- Title + badges -->
      <h2 class="product-title">{{ product.title }}</h2>
      <div v-if="badges.length" class="badges">
        <span v-for="b in badges" :key="b" class="badge-tag">{{ b }}</span>
      </div>

      <!-- SKU selector -->
      <SkuSelector v-if="specs.length" :specs="specs" @change="sku = $event" />

      <!-- Shipping info -->
      <div class="shipping" v-if="product.shipping_from">
        <span>📦 发货地: {{ product.shipping_from }}</span>
        <span v-if="product.free_shipping" class="free-shipping">包邮</span>
      </div>

      <!-- 3D preview button -->
      <Model3DViewer :model-url="product.model_3d_url" />

      <!-- Detail HTML -->
      <div v-if="product.detail_html" class="detail-html" v-html="product.detail_html"></div>

      <!-- Params table -->
      <div v-if="paramsList.length" class="params-section">
        <h3>商品参数</h3>
        <div v-for="(v, k) in paramsList" :key="k" class="param-row">
          <span class="param-key">{{ k }}</span>
          <span class="param-val">{{ v }}</span>
        </div>
      </div>

      <!-- Original description fallback -->
      <p v-if="!product.detail_html && product.description" class="desc">{{ product.description }}</p>
    </div>

    <!-- Reviews -->
    <ProductReviews :product-id="product.id" />

    <!-- Buy bar -->
    <div class="buy-bar">
      <button class="add-cart" @click="handleAddCart">加入购物车</button>
      <button class="buy-now" @click="handleBuy">立即购买</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="detail" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getProduct, addToCart, checkout } from '../api/shop.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import ImageCarousel from '../components/ImageCarousel.vue';
import SkuSelector from '../components/SkuSelector.vue';
import Model3DViewer from '../components/Model3DViewer.vue';
import ProductReviews from './ProductReviews.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const router = useRouter();
const product = ref(null);
const sku = ref({});

const productImages = computed(() => {
  if (!product.value) return [];
  const images = product.value.images ? JSON.parse(product.value.images) : [];
  return images.length ? images : (product.value.image ? [product.value.image] : []);
});

const specs = computed(() => {
  if (!product.value || !product.value.specs) return [];
  try { return typeof product.value.specs === 'string' ? JSON.parse(product.value.specs) : product.value.specs; }
  catch { return []; }
});

const paramsList = computed(() => {
  if (!product.value || !product.value.params) return {};
  try { return typeof product.value.params === 'string' ? JSON.parse(product.value.params) : product.value.params; }
  catch { return {}; }
});

const badges = computed(() => {
  if (!product.value || !product.value.badges) return [];
  try { return typeof product.value.badges === 'string' ? JSON.parse(product.value.badges) : product.value.badges; }
  catch { return []; }
});

onMounted(async () => {
  const res = await getProduct(route.params.id);
  product.value = res.data.product;
});

async function handleAddCart() {
  await addToCart(product.value.id);
  toast('已加入购物车');
}

async function handleBuy() {
  await addToCart(product.value.id);
  const order = await checkout();
  router.push(`/pay/${order.data.order_id}`);
}
</script>

<style scoped>
.product-detail { background: var(--bg); min-height: 100vh; padding-bottom: 56px; }

.info-section { padding: 12px var(--page-padding); background: var(--surface); margin-top: 1px; }
.price-row { display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px; }
.price { font-size: 24px; font-weight: 700; color: var(--price-color); }
.original-price { font-size: var(--text-sm); color: var(--text-dim); text-decoration: line-through; }
.sales { font-size: var(--text-xs); color: var(--text-muted); }

.product-title { font-size: var(--text-lg); font-weight: 600; color: var(--text); margin-bottom: 8px; line-height: 1.4; }
.badges { display: flex; gap: 6px; margin-bottom: 8px; }
.badge-tag { padding: 2px 8px; border-radius: 4px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 11px; }

.shipping { display: flex; align-items: center; gap: 8px; font-size: var(--text-xs); color: var(--text-muted); padding: 8px 0; }
.free-shipping { color: var(--free-badge); font-weight: 500; }

.detail-html { padding: 0; font-size: var(--text-sm); line-height: 1.7; color: var(--text-secondary); }
.detail-html :deep(img) { width: 100%; display: block; margin: 4px 0; }

.params-section { margin-top: 12px; }
.params-section h3 { font-size: var(--text-base); margin-bottom: 8px; color: var(--text); }
.param-row { display: flex; padding: 6px 0; font-size: var(--text-sm); border-bottom: 1px solid var(--border); }
.param-key { color: var(--text-muted); width: 72px; flex-shrink: 0; }
.param-val { color: var(--text); }

.desc { font-size: var(--text-sm); color: var(--text-secondary); line-height: 1.6; }

.buy-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; gap: 0; background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: env(safe-area-inset-bottom); }
.add-cart { flex: 1; padding: var(--space-md); background: var(--warning); color: #fff; border: none; font-size: var(--text-base); font-weight: 600; cursor: pointer; }
.buy-now { flex: 1; padding: var(--space-md); background: var(--primary); color: #fff; border: none; font-size: var(--text-base); font-weight: 600; cursor: pointer; }
@media (min-width: 768px) { .buy-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); } }
</style>
