<template>
  <div class="guide-detail" v-if="guide">
    <PageHeader :title="guide.nickname" :show-back="true" />
    <div class="profile-section">
      <img :src="guide.avatar || '/default-avatar.png'" class="avatar" />
      <h2>{{ guide.nickname }} <span v-if="guide.verified" class="v-badge">V</span></h2>
      <div class="rating">{{ guide.rating || '5.0' }}分 · {{ guide.tour_count || 0 }}次导钓</div>
      <div class="region">{{ guide.region }}</div>
      <p class="bio">{{ guide.bio }}</p>
    </div>
    <div class="booking-bar">
      <span class="price">¥{{ guide.price }}/天</span>
      <button class="book-btn" @click="handleBook">预约导钓</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getGuide, bookGuide } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const guide = ref(null);

onMounted(async () => {
  const res = await getGuide(route.params.id);
  guide.value = res.data.guide;
});

async function handleBook() {
  await bookGuide(guide.value.id, {});
  toast('预约成功');
}
</script>

<style scoped>
.profile-section { background: var(--surface); padding: var(--space-xl); text-align: center; }
.avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; margin-bottom: var(--space-md); background: var(--surface-hover); }
h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; vertical-align: middle; }
.rating { color: var(--warning); font-size: var(--text-sm); margin-top: var(--space-xs); }
.region { color: var(--text-muted); font-size: var(--text-sm); }
.bio { color: var(--text-secondary); font-size: var(--text-sm); margin-top: var(--space-md); line-height: var(--lh-normal); }

.booking-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: space-between; padding: var(--space-md) var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-md) + env(safe-area-inset-bottom)); }
.price { font-size: var(--text-lg); font-weight: 700; color: var(--price-color); }
.book-btn { padding: var(--space-md) var(--space-xl); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .booking-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
