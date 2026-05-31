<template>
  <div class="checkout-page">
    <PageHeader title="确认订单" :show-back="true" />
    <AddressPicker v-model="selectedAddressId" />
    <div class="order-section">
      <h3>订单明细</h3>
      <div v-for="item in items" :key="item.id" class="order-item">
        <img :src="item.image" class="order-img" />
        <div class="order-info">
          <span class="order-title">{{ item.title }}</span>
          <span class="order-qty">x{{ item.quantity }}</span>
        </div>
        <span class="order-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
      </div>
    </div>
    <div class="form-section">
      <h3>配送方式</h3>
      <label class="radio-row"><input type="radio" v-model="shipping" value="express" checked /> 快递配送</label>
    </div>
    <div class="form-section">
      <h3>订单备注</h3>
      <textarea v-model="remark" placeholder="选填: 如有特殊要求请注明" rows="2"></textarea>
    </div>
    <div class="form-section">
      <h3 @click="showInvoice = !showInvoice" class="collapse-header">发票信息 {{ showInvoice ? '▾' : '▸' }}</h3>
      <div v-if="showInvoice" class="invoice-form">
        <select v-model="invoice.type">
          <option value="">不需要发票</option>
          <option value="personal">个人</option>
          <option value="company">公司</option>
        </select>
        <input v-if="invoice.type" v-model="invoice.title" placeholder="发票抬头" />
        <input v-if="invoice.type === 'company'" v-model="invoice.tax_no" placeholder="税号" />
      </div>
    </div>
    <div class="total-section">
      <span>合计: <strong>¥{{ total }}</strong></span>
      <button class="submit-btn" @click="handleSubmit">提交订单</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getCart, getAddresses, checkout } from '../api/shop.js';
import AddressPicker from '../components/AddressPicker.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const router = useRouter();
const items = ref([]);
const selectedAddressId = ref(0);
const addresses = ref([]);
const shipping = ref('express');
const remark = ref('');
const showInvoice = ref(false);
const invoice = reactive({ type: '', title: '', tax_no: '' });

const total = computed(() => items.value.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2));

onMounted(async () => {
  const cartRes = await getCart();
  const allItems = cartRes.data.items || [];
  const ids = route.query.items ? route.query.items.split(',').map(Number) : [];
  items.value = ids.length ? allItems.filter(i => ids.includes(i.id)) : allItems;

  const addrRes = await getAddresses();
  addresses.value = addrRes.data.addresses || [];
  const def = addresses.value.find(a => a.is_default);
  if (def) selectedAddressId.value = def.id;
});

async function handleSubmit() {
  const addr = addresses.value.find(a => a.id === selectedAddressId.value);
  if (!addr) return toast('请选择收货地址');
  const orderRes = await checkout({
    address: { name: addr.name, phone: addr.phone, province: addr.province, city: addr.city, district: addr.district, detail: addr.detail },
    remark: remark.value,
    invoice: invoice.type ? { type: invoice.type, title: invoice.title, tax_no: invoice.tax_no } : null,
  });
  router.push(`/pay/${orderRes.data.order_id}`);
}
</script>

<style scoped>
.order-section, .form-section { background: var(--surface); margin-top: 8px; padding: 12px var(--page-padding); }
.order-section h3, .form-section h3 { font-size: var(--text-sm); font-weight: 600; color: var(--text); margin-bottom: 8px; }
.order-item { display: flex; align-items: center; gap: 10px; padding: 8px 0; }
.order-img { width: 48px; height: 48px; border-radius: 4px; object-fit: cover; }
.order-info { flex: 1; display: flex; flex-direction: column; }
.order-title { font-size: var(--text-sm); color: var(--text); }
.order-qty { font-size: var(--text-xs); color: var(--text-muted); }
.order-price { font-size: var(--text-sm); color: var(--text); }
.radio-row { display: flex; align-items: center; gap: 6px; font-size: var(--text-sm); cursor: pointer; }
textarea { width: 100%; padding: 8px; border: 1px solid var(--border); border-radius: 4px; font-size: var(--text-sm); resize: vertical; }
.collapse-header { cursor: pointer; user-select: none; }
.invoice-form { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.invoice-form select, .invoice-form input { padding: 8px; border: 1px solid var(--border); border-radius: 4px; font-size: var(--text-sm); }
.total-section { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: space-between; padding: 12px var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
.total-section strong { color: var(--price-color); font-size: var(--text-lg); }
.submit-btn { padding: 10px 24px; background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }
@media (min-width: 768px) { .total-section { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); } }
</style>
