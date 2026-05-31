<template>
  <div class="admin-orders">
    <PageHeader title="订单管理" :show-back="true" />
    <div class="status-tabs">
      <button v-for="s in statuses" :key="s.value" :class="{ active: filter === s.value }" @click="filter = s.value; load()">{{ s.label }}</button>
    </div>
    <div v-if="orders.length" class="order-list">
      <div v-for="o in orders" :key="o.id" class="order-card" @click="$router.push(`/shop-admin/orders/${o.id}`)">
        <div class="order-top"><span class="order-id">#{{ o.id }}</span><span class="order-user">{{ o.user_nickname }}</span><span class="order-status" :class="o.status">{{ ORDER_STATUS_MAP[o.status] || o.status }}</span></div>
        <div class="order-title">{{ o.title }}</div>
        <div class="order-bottom"><span>¥{{ o.amount }}</span><span>{{ formatTime(o.created_at) }}</span></div>
      </div>
    </div>
    <EmptyState v-else icon="bookmark" message="暂无订单" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { adminGetOrders } from '../api/shopAdmin.js';
import PageHeader from '../components/PageHeader.vue';
import EmptyState from '../components/EmptyState.vue';
import { formatTime } from '../utils/format.js';
import { ORDER_STATUS_MAP } from '../utils/status.js';

const filter = ref('');
const orders = ref([]);
const statuses = Object.entries(ORDER_STATUS_MAP).map(([value, label]) => ({ label, value }));

async function load() { const res = await adminGetOrders(filter.value || undefined); orders.value = res.data.orders; }
onMounted(load);
</script>

<style scoped>
.status-tabs { display: flex; overflow-x: auto; gap: 0; background: var(--surface); }
.status-tabs button { flex-shrink: 0; padding: 10px 14px; border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); white-space: nowrap; }
.status-tabs button.active { border-bottom-color: var(--primary); color: var(--primary); font-weight: 500; }
.order-card { padding: 12px var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.order-top { display: flex; gap: 8px; font-size: var(--text-xs); margin-bottom: 6px; }
.order-id { color: var(--text-muted); }
.order-user { color: var(--text); font-weight: 500; flex: 1; }
.order-status { font-weight: 600; }
.order-status.pending { color: var(--warning); }
.order-status.paid { color: var(--success); }
.order-status.shipped { color: var(--primary); }
.order-title { font-size: var(--text-sm); color: var(--text); margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.order-bottom { display: flex; justify-content: space-between; font-size: var(--text-xs); color: var(--text-muted); }
.order-bottom span:first-child { color: var(--price-color); font-weight: 600; }
</style>
