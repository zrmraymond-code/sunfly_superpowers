<template>
  <div class="pay-page" v-if="order">
    <PageHeader title="支付订单" :show-back="true" />
    <div class="pay-info">
      <div class="order-summary">
        <span class="label">订单号</span><span>{{ order.id }}</span>
        <span class="label">商品</span><span>{{ order.title }}</span>
        <span class="label">金额</span><span class="amount">¥{{ order.amount }}</span>
      </div>
      <div class="countdown" v-if="timeLeft > 0">请在 {{ formatCountdown() }} 内完成支付</div>
    </div>
    <div class="pay-methods">
      <h3>选择支付方式</h3>
      <button class="pay-btn alipay" @click="pay('alipay')" :disabled="paying">
        <span>支付宝</span><span class="arrow">→</span>
      </button>
      <button class="pay-btn wechat" @click="pay('wechat')" :disabled="paying">
        <span>微信支付</span><span class="arrow">→</span>
      </button>
    </div>
    <div v-if="paying" class="paying-overlay">
      <div class="spinner"></div>
      <span>支付处理中...</span>
    </div>
  </div>
  <LoadingSkeleton v-else mode="detail" />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getOrder } from '../api/shop.js';
import { pay as payApi } from '../api/shopAdmin.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const router = useRouter();
const order = ref(null);
const paying = ref(false);
const timeLeft = ref(900);
let timer = null;

onMounted(async () => {
  const res = await getOrder(route.params.id);
  order.value = res.data.order;
  if (order.value.status !== 'pending') { toast('订单已支付或已取消'); router.replace(`/orders/${order.value.id}`); return; }
  timer = setInterval(() => { timeLeft.value--; if (timeLeft.value <= 0) { clearInterval(timer); toast('订单已超时'); router.replace(`/orders/${order.value.id}`); } }, 1000);
});

onUnmounted(() => { if (timer) clearInterval(timer); });

async function pay(method) {
  paying.value = true;
  try {
    await payApi(order.value.id, method);
    toast('支付成功');
    router.replace(`/orders/${order.value.id}`);
  } catch { toast('支付失败，请重试'); paying.value = false; }
}

function formatCountdown() {
  const m = Math.floor(timeLeft.value / 60);
  const s = timeLeft.value % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
</script>

<style scoped>
.pay-info { background: var(--surface); padding: 16px var(--page-padding); }
.order-summary { display: grid; grid-template-columns: 64px 1fr; gap: 8px; font-size: var(--text-sm); }
.label { color: var(--text-muted); }
.amount { color: var(--price-color); font-size: var(--text-lg); font-weight: 700; }
.countdown { text-align: center; margin-top: 12px; color: var(--warning); font-size: var(--text-sm); }
.pay-methods { padding: 20px var(--page-padding); }
.pay-methods h3 { font-size: var(--text-base); margin-bottom: 16px; }
.pay-btn { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 16px; border: 2px solid var(--border); border-radius: 8px; background: var(--surface); margin-bottom: 12px; font-size: var(--text-base); cursor: pointer; transition: border-color 0.2s; }
.pay-btn.alipay:hover { border-color: #1677ff; }
.pay-btn.wechat:hover { border-color: #07c160; }
.pay-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.arrow { font-size: 18px; color: var(--text-dim); }
.paying-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 300; color: #fff; font-size: var(--text-lg); gap: 12px; }
.spinner { width: 36px; height: 36px; border: 3px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
