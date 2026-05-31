<template>
  <div class="product-reviews">
    <h3 class="reviews-title">用户评价 ({{ reviews.length }})</h3>
    <div v-if="reviews.length" class="review-list">
      <div v-for="r in reviews" :key="r.id" class="review-item">
        <div class="review-header">
          <StarRating :rating="r.rating" />
          <span class="review-user">{{ r.user_nickname }}</span>
          <span class="review-time">{{ formatTime(r.created_at) }}</span>
        </div>
        <p v-if="r.body" class="review-body">{{ r.body }}</p>
        <div v-if="reviewImages(r)" class="review-images">
          <img v-for="(img, i) in reviewImages(r)" :key="i" :src="img" class="review-img" loading="lazy" />
        </div>
      </div>
    </div>
    <div v-else class="no-reviews">暂无评价，成为第一个评价的人</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import StarRating from '../components/StarRating.vue';
import { formatTime } from '../utils/format.js';
import client from '../api/client.js';

const props = defineProps({ productId: { type: Number, required: true } });
const reviews = ref([]);

onMounted(async () => {
  try {
    const res = await client.get(`/products/${props.productId}/reviews`);
    reviews.value = res.data.reviews || [];
  } catch { reviews.value = []; }
});

function reviewImages(r) {
  try { return r.images ? JSON.parse(r.images) : []; }
  catch { return []; }
}
</script>

<style scoped>
.product-reviews { padding: 16px var(--page-padding); background: var(--surface); margin-top: 8px; }
.reviews-title { font-size: var(--text-base); font-weight: 600; color: var(--text); margin-bottom: 12px; }
.review-item { padding: 12px 0; border-bottom: 1px solid var(--border); }
.review-header { display: flex; align-items: center; gap: 8px; }
.review-user { font-size: var(--text-sm); color: var(--text); font-weight: 500; }
.review-time { font-size: var(--text-xs); color: var(--text-dim); margin-left: auto; }
.review-body { font-size: var(--text-sm); color: var(--text-secondary); margin-top: 6px; line-height: 1.5; }
.review-images { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
.review-img { width: 80px; height: 80px; border-radius: 4px; object-fit: cover; }
.no-reviews { text-align: center; padding: 20px; color: var(--text-dim); font-size: var(--text-sm); }
</style>
