<template>
  <div class="order-detail-page" v-if="order">
    <PageHeader :title="'订单 #' + order.id" :show-back="true" />
    <div class="status-header">
      <span class="status-badge" :class="order.status">{{ ORDER_STATUS_MAP[order.status] || order.status }}</span>
      <span class="order-amount">¥{{ order.amount }}</span>
    </div>
    <div class="section"><h3>买家信息</h3><p>{{ order.user_nickname }}</p></div>
    <div class="section" v-if="order.address"><h3>收货地址</h3><p>{{ addrText }}</p></div>
    <div class="section"><h3>商品明细</h3>
      <div v-for="item in order.items" :key="item.id" class="order-item">
        <img v-if="item.image" :src="item.image" class="item-img" />
        <span>{{ item.title }}</span><span>x{{ item.quantity }}</span><span>¥{{ item.price }}</span>
      </div>
    </div>
    <div class="section" v-if="order.remark"><h3>备注</h3><p>{{ order.remark }}</p></div>
    <div class="actions" v-if="order.status === 'paid'">
      <button class="action-btn ship" @click="handleShip">确认发货</button>
    </div>
    <div class="actions" v-if="order.status === 'paid' || order.status === 'shipped'">
      <button class="action-btn refund" @click="handleRefund">退款</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { adminGetOrder, shipOrder, refundOrder } from '../api/shopAdmin.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';
import { ORDER_STATUS_MAP } from '../utils/status.js';
import { parseJsonObject } from '../utils/safeParse.js';

const route = useRoute();
const order = ref(null);

const addrText = computed(() => {
  if (!order.value || !order.value.address) return '';
  const a = parseJsonObject(order.value.address);
  return `${a.name || ''} ${a.phone || ''} ${a.province || ''}${a.city || ''}${a.district || ''} ${a.detail || ''}`;
});

onMounted(async () => { const res = await adminGetOrder(route.params.id); order.value = res.data.order; });

async function handleShip() { await shipOrder(order.value.id); order.value.status = 'shipped'; toast('已发货'); }
async function handleRefund() { await refundOrder(order.value.id); order.value.status = 'refunded'; toast('已退款'); }
</script>

<style scoped>
.status-header { display: flex; justify-content: space-between; align-items: center; padding: 16px var(--page-padding); background: var(--surface); margin-bottom: 8px; }
.status-badge { font-size: var(--text-base); font-weight: 600; }
.status-badge.paid { color: var(--success); }
.status-badge.pending { color: var(--warning); }
.status-badge.shipped { color: var(--primary); }
.order-amount { font-size: 22px; font-weight: 700; color: var(--price-color); }
.section { background: var(--surface); padding: 12px var(--page-padding); margin-bottom: 8px; }
.section h3 { font-size: var(--text-sm); font-weight: 600; color: var(--text); margin-bottom: 8px; }
.section p { font-size: var(--text-sm); color: var(--text-secondary); }
.order-item { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: var(--text-sm); border-bottom: 1px solid var(--border); }
.order-item span:last-child { margin-left: auto; color: var(--price-color); }
.item-img { width: 40px; height: 40px; border-radius: 4px; object-fit: cover; }
.actions { padding: 12px var(--page-padding); display: flex; gap: 12px; }
.action-btn { flex: 1; padding: 12px; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; color: #fff; }
.action-btn.ship { background: var(--primary); }
.action-btn.refund { background: var(--warning); }
</style>
