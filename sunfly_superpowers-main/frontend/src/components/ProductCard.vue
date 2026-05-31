<template>
  <div class="product-card" @click="$router.push(`/shop/${product.id}`)">
    <div class="image"><img :src="displayImage" :alt="product.title" loading="lazy" /></div>
    <div class="info">
      <h3>{{ product.title }}</h3>
      <div class="bottom">
        <span class="price">¥{{ product.price }}</span>
        <button class="cart-btn" @click.stop="$emit('add-cart', product.id)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 6h18" stroke="#fff" stroke-width="1.8"/></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { firstImage } from '../utils/safeParse.js';

const props = defineProps({ product: { type: Object, required: true } });
defineEmits(['add-cart']);

const displayImage = computed(() => props.product.image || firstImage(props.product.images));
</script>

<style scoped>
.product-card { background: var(--surface); border-radius: var(--radius); overflow: hidden; cursor: pointer; box-shadow: var(--shadow); }
.image { width: 100%; padding-top: 100%; position: relative; background: var(--surface-hover); }
.image img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.info { padding: 10px 12px 12px; }
.info h3 { font-size: var(--text-sm); font-weight: 500; color: var(--text); line-height: var(--lh-tight); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: var(--space-sm); }
.bottom { display: flex; align-items: center; justify-content: space-between; }
.price { font-size: var(--text-base); font-weight: 700; color: var(--price-color); }
.cart-btn { width: 28px; height: 28px; border-radius: 50%; background: var(--primary); border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; }
</style>
