<template>
  <div class="order-list-page">
    <PageHeader title="我的订单" :show-back="true" />
    <LoadingSkeleton v-if="loading" mode="list" :count="4" />
    <template v-else>
      <div v-for="o in orders" :key="o.id" class="order-item" @click="$router.push(`/orders/${o.id}`)">
        <div class="order-header">
          <span class="order-id">订单号: {{ o.id }}</span>
          <span class="order-status" :class="o.status">{{ orderStatusText(o.status) }}</span>
        </div>
        <div class="order-body">
          <span class="order-title">{{ o.title }}</span>
          <span class="order-price">¥{{ o.amount }}</span>
        </div>
        <div class="order-time">{{ formatTime(o.created_at) }}</div>
      </div>
      <EmptyState v-if="!orders.length" icon="bookmark" message="暂无订单" action="去逛逛" @action-click="$router.push('/shop')" />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getOrders } from '../api/shop.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { formatTime } from '../utils/format.js';
import { orderStatusText } from '../utils/status.js';

const orders = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await getOrders();
  orders.value = res.data.orders;
  loading.value = false;
});
</script>

<style scoped>
.order-item { padding: var(--space-md) var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.order-header { display: flex; justify-content: space-between; margin-bottom: var(--space-sm); }
.order-id { font-size: var(--text-xs); color: var(--text-muted); }
.order-status { font-size: var(--text-xs); font-weight: 600; }
.order-status.paid { color: var(--success); }
.order-status.pending { color: var(--warning); }
.order-status.cancelled { color: var(--text-dim); }
.order-body { display: flex; justify-content: space-between; }
.order-title { font-size: var(--text-sm); color: var(--text); }
.order-price { font-size: var(--text-sm); font-weight: 600; color: var(--price-color); }
.order-time { font-size: var(--text-xs); color: var(--text-dim); margin-top: 4px; }
</style>
