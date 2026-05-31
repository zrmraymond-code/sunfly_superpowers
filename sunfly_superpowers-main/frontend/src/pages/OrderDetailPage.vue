<template>
  <div class="order-detail" v-if="order">
    <PageHeader :title="'订单 ' + order.id" :show-back="true" />
    <div class="status-card">
      <span class="status-badge" :class="order.status">{{ orderStatusText(order.status) }}</span>
      <span class="amount">¥{{ order.amount }}</span>
    </div>
    <div class="detail-section">
      <h3>订单信息</h3>
      <div class="detail-row"><span>订单号</span><span>{{ order.id }}</span></div>
      <div class="detail-row"><span>商品</span><span>{{ order.title }}</span></div>
      <div class="detail-row"><span>创建时间</span><span>{{ formatTime(order.created_at) }}</span></div>
      <div class="detail-row" v-if="order.paid_at"><span>支付时间</span><span>{{ formatTime(order.paid_at) }}</span></div>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getOrder } from '../api/shop.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { formatTime } from '../utils/format.js';
import { orderStatusText } from '../utils/status.js';

const route = useRoute();
const order = ref(null);

onMounted(async () => {
  const res = await getOrder(route.params.id);
  order.value = res.data.order;
});

</script>

<style scoped>
.status-card { display: flex; justify-content: space-between; align-items: center; padding: var(--space-lg) var(--page-padding); background: var(--surface); margin-bottom: var(--space-sm); }
.status-badge { font-size: var(--text-base); font-weight: 600; }
.status-badge.paid { color: var(--success); }
.status-badge.pending { color: var(--warning); }
.amount { font-size: var(--text-xl); font-weight: 700; color: var(--price-color); }

.detail-section { background: var(--surface); padding: var(--space-lg) var(--page-padding); }
.detail-section h3 { font-size: var(--text-base); margin-bottom: var(--space-md); color: var(--text); }
.detail-row { display: flex; justify-content: space-between; padding: var(--space-sm) 0; font-size: var(--text-sm); border-bottom: 1px solid var(--border); }
.detail-row span:first-child { color: var(--text-muted); }
.detail-row span:last-child { color: var(--text); }
</style>
