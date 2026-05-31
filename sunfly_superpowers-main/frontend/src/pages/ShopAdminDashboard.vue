<template>
  <div class="dashboard-page">
    <PageHeader title="电商管理" :show-logo="true" />
    <div v-if="stats" class="stats-grid">
      <div class="stat-card"><strong>{{ stats.today_orders }}</strong><span>今日订单</span></div>
      <div class="stat-card"><strong>¥{{ stats.today_amount }}</strong><span>今日成交</span></div>
      <div class="stat-card"><strong>{{ stats.week_orders }}</strong><span>本周订单</span></div>
      <div class="stat-card"><strong>¥{{ stats.week_amount }}</strong><span>本周成交</span></div>
      <div class="stat-card"><strong>{{ stats.month_orders }}</strong><span>本月订单</span></div>
      <div class="stat-card"><strong>¥{{ stats.month_amount }}</strong><span>本月成交</span></div>
      <div class="stat-card warn"><strong>{{ stats.pending_orders }}</strong><span>待处理订单</span></div>
      <div class="stat-card"><strong>{{ stats.total_products }}</strong><span>在售商品</span></div>
    </div>
    <div class="nav-links">
      <router-link to="/shop-admin/products" class="nav-card">📦 商品管理</router-link>
      <router-link to="/shop-admin/orders" class="nav-card">📋 订单管理</router-link>
    </div>
    <LoadingSkeleton v-if="!stats" mode="list" :count="4" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getDashboard } from '../api/shopAdmin.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';

const stats = ref(null);
onMounted(async () => { const res = await getDashboard(); stats.value = res.data; });
</script>

<style scoped>
.stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px var(--page-padding); }
.stat-card { background: var(--surface); padding: 16px; border-radius: var(--radius); text-align: center; }
.stat-card strong { display: block; font-size: 22px; color: var(--text); margin-bottom: 4px; }
.stat-card span { font-size: var(--text-xs); color: var(--text-muted); }
.stat-card.warn strong { color: var(--price-color); }
.nav-links { display: flex; gap: 12px; padding: 12px var(--page-padding); }
.nav-card { flex: 1; padding: 20px; background: var(--surface); border-radius: var(--radius); text-align: center; text-decoration: none; font-size: var(--text-base); color: var(--text); font-weight: 500; box-shadow: var(--shadow); }
</style>
