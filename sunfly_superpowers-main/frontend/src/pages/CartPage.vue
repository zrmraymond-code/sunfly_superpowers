<template>
  <div class="cart-page">
    <PageHeader title="购物车" :show-back="true" />
    <div v-if="items.length" class="cart-list">
      <div v-for="item in items" :key="item.id" class="cart-item" :class="{ invalid: item.stock === 0 }">
        <input type="checkbox" :checked="checkedIds.has(item.id)" @change="toggleCheck(item.id)" class="check" />
        <img :src="item.image" class="item-img" />
        <div class="item-info">
          <h3>{{ item.title }}</h3>
          <span class="item-price">¥{{ item.price }}</span>
          <span v-if="item.stock === 0" class="stock-warn">已失效</span>
          <span v-else-if="item.stock < 10" class="stock-warn">仅剩 {{ item.stock }} 件</span>
        </div>
        <div class="qty-control" v-if="item.stock > 0">
          <button @click="changeQty(item.id, item.quantity - 1)" :disabled="item.quantity <= 1">-</button>
          <span>{{ item.quantity }}</span>
          <button @click="changeQty(item.id, item.quantity + 1)" :disabled="item.quantity >= item.stock">+</button>
        </div>
        <button class="remove-btn" @click="removeItem(item.id)">删除</button>
      </div>
    </div>
    <EmptyState v-else icon="bookmark" message="购物车是空的" action="去逛逛" @action-click="$router.push('/shop')" />
    <div class="checkout-bar" v-if="items.length">
      <label class="select-all"><input type="checkbox" :checked="allChecked" @change="toggleAll" /> 全选</label>
      <span class="selected-info">已选 {{ checkedCount }} 件</span>
      <span class="total">合计: <strong>¥{{ total }}</strong></span>
      <button class="checkout-btn" @click="handleCheckout" :disabled="checkedCount === 0">结算</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getCart, updateCartItem, removeCartItem } from '../api/shop.js';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const router = useRouter();
const items = ref([]);
const checkedIds = ref(new Set());

const checkedItems = computed(() => items.value.filter(i => checkedIds.value.has(i.id) && i.stock > 0));
const checkedCount = computed(() => checkedItems.value.reduce((s, i) => s + i.quantity, 0));
const total = computed(() => checkedItems.value.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2));
const allChecked = computed(() => items.value.length > 0 && items.value.filter(i => i.stock > 0).every(i => checkedIds.value.has(i.id)));

onMounted(async () => {
  const res = await getCart();
  items.value = (res.data.items || []).map(i => ({ ...i, stock: i.stock ?? 99 }));
  checkedIds.value = new Set(items.value.filter(i => i.stock > 0).map(i => i.id));
});

function toggleCheck(id) {
  const s = new Set(checkedIds.value);
  s.has(id) ? s.delete(id) : s.add(id);
  checkedIds.value = s;
}

function toggleAll() {
  if (allChecked.value) checkedIds.value = new Set();
  else checkedIds.value = new Set(items.value.filter(i => i.stock > 0).map(i => i.id));
}

async function changeQty(itemId, qty) {
  if (qty <= 0) {
    await removeCartItem(itemId);
    items.value = items.value.filter(i => i.id !== itemId);
    const s = new Set(checkedIds.value); s.delete(itemId); checkedIds.value = s;
    return;
  }
  const res = await updateCartItem(itemId, qty);
  items.value = (res.data.items || []).map(i => ({ ...i, stock: i.stock ?? 99 }));
}

async function removeItem(itemId) {
  await removeCartItem(itemId);
  items.value = items.value.filter(i => i.id !== itemId);
  const s = new Set(checkedIds.value); s.delete(itemId); checkedIds.value = s;
  toast('已删除');
}

function handleCheckout() {
  if (checkedCount.value === 0) return;
  const ids = [...checkedIds.value];
  router.push({ path: '/checkout', query: { items: ids.join(',') } });
}
</script>

<style scoped>
.cart-item { display: flex; align-items: center; gap: 10px; padding: 12px var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); }
.cart-item.invalid { opacity: 0.5; }
.check { width: 20px; height: 20px; cursor: pointer; accent-color: var(--primary); flex-shrink: 0; }
.item-img { width: 72px; height: 72px; border-radius: var(--radius-sm); object-fit: cover; flex-shrink: 0; background: var(--surface-hover); }
.item-info { flex: 1; min-width: 0; }
.item-info h3 { font-size: var(--text-sm); font-weight: 500; color: var(--text); margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item-price { font-size: var(--text-base); font-weight: 600; color: var(--price-color); }
.stock-warn { display: block; font-size: 11px; color: var(--price-color); margin-top: 2px; }
.qty-control { display: flex; align-items: center; gap: 6px; }
.qty-control button { width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; }
.qty-control button:disabled { opacity: 0.3; cursor: not-allowed; }
.qty-control span { font-size: var(--text-sm); min-width: 20px; text-align: center; }
.remove-btn { background: none; border: none; color: var(--text-dim); font-size: var(--text-xs); cursor: pointer; padding: 4px; flex-shrink: 0; }

.checkout-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; gap: 8px; padding: 10px var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(10px + env(safe-area-inset-bottom)); font-size: var(--text-sm); }
.select-all { display: flex; align-items: center; gap: 4px; cursor: pointer; white-space: nowrap; color: var(--text); }
.select-all input { accent-color: var(--primary); }
.selected-info { color: var(--text-muted); }
.total { color: var(--text); }
.total strong { color: var(--price-color); font-size: var(--text-base); }
.checkout-btn { padding: 8px 20px; background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-sm); font-weight: 600; cursor: pointer; }
.checkout-btn:disabled { opacity: 0.4; cursor: not-allowed; }

@media (min-width: 768px) { .checkout-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); } }
</style>
