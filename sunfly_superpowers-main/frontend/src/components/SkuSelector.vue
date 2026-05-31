<template>
  <div class="sku-selector" v-if="specs.length">
    <div v-for="spec in specs" :key="spec.name" class="sku-group">
      <label class="sku-label">{{ spec.name }}</label>
      <div class="sku-options">
        <button v-for="v in spec.values" :key="v" class="sku-option" :class="{ active: selected[spec.name] === v }" @click="select(spec.name, v)">{{ v }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue';

const props = defineProps({ specs: { type: Array, default: () => [] } });
const emit = defineEmits(['change']);

const selected = reactive({});

function select(name, value) {
  selected[name] = value;
  emit('change', { ...selected });
}
</script>

<style scoped>
.sku-group { margin-bottom: 12px; }
.sku-label { font-size: var(--text-sm); color: var(--text-muted); margin-bottom: 8px; display: block; }
.sku-options { display: flex; flex-wrap: wrap; gap: 8px; }
.sku-option { padding: 6px 16px; border: 1px solid var(--border); border-radius: 4px; background: var(--surface); font-size: var(--text-sm); cursor: pointer; color: var(--text); }
.sku-option.active { border-color: var(--primary); color: var(--primary); background: var(--accent-light); }
</style>
