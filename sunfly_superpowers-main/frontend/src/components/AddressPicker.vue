<template>
  <div class="address-picker">
    <div class="addr-header">
      <span class="addr-title">选择收货地址</span>
      <button class="addr-new" @click="showForm = !showForm">{{ showForm ? '取消' : '+ 新建地址' }}</button>
    </div>

    <div v-if="showForm" class="addr-form">
      <input v-model="form.name" placeholder="收货人姓名" />
      <input v-model="form.phone" placeholder="手机号码" />
      <div class="addr-row">
        <input v-model="form.province" placeholder="省" />
        <input v-model="form.city" placeholder="市" />
        <input v-model="form.district" placeholder="区" />
      </div>
      <input v-model="form.detail" placeholder="详细地址" />
      <label class="default-label"><input type="checkbox" v-model="form.is_default" /> 设为默认地址</label>
      <button class="submit-btn" @click="handleCreate" :disabled="submitting">保存地址</button>
    </div>

    <div v-if="addresses.length" class="addr-list">
      <div v-for="a in addresses" :key="a.id" class="addr-item" :class="{ selected: modelValue === a.id }" @click="$emit('update:modelValue', a.id)">
        <div class="addr-radio"><span v-if="modelValue === a.id" class="radio-check"></span></div>
        <div class="addr-info">
          <div class="addr-contact">{{ a.name }} {{ a.phone }}</div>
          <div class="addr-full">{{ a.province }} {{ a.city }} {{ a.district }} {{ a.detail }}</div>
        </div>
        <span v-if="a.is_default" class="default-tag">默认</span>
      </div>
    </div>
    <div v-else class="addr-empty" v-if="!showForm">暂无收货地址</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getAddresses, createAddress } from '../api/shop.js';

const props = defineProps({ modelValue: { type: Number, default: 0 } });
defineEmits(['update:modelValue']);

const addresses = ref([]);
const showForm = ref(false);
const submitting = ref(false);
const form = ref({ name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: false });

onMounted(async () => {
  const res = await getAddresses();
  addresses.value = res.data.addresses;
  if (!props.modelValue && addresses.value.length) {
    const def = addresses.value.find(a => a.is_default);
    // Parent handles selection via v-model
  }
});

async function handleCreate() {
  const f = form.value;
  if (!f.name || !f.phone || !f.province || !f.city || !f.district || !f.detail) return;
  submitting.value = true;
  const res = await createAddress(f);
  addresses.value.unshift({ id: res.data.id, ...f });
  form.value = { name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: false };
  showForm.value = false;
  submitting.value = false;
}
</script>

<style scoped>
.address-picker { background: var(--surface); }
.addr-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; }
.addr-title { font-size: var(--text-sm); font-weight: 600; }
.addr-new { background: none; border: none; color: var(--primary); font-size: var(--text-sm); cursor: pointer; }
.addr-form { padding: 0 16px 12px; display: flex; flex-direction: column; gap: 8px; }
.addr-form input { padding: 8px; border: 1px solid var(--border); border-radius: 4px; font-size: var(--text-sm); }
.addr-row { display: flex; gap: 8px; }
.addr-row input { flex: 1; }
.default-label { font-size: var(--text-xs); color: var(--text-muted); display: flex; align-items: center; gap: 4px; }
.submit-btn { padding: 10px; background: var(--primary); color: #fff; border: none; border-radius: 4px; font-size: var(--text-sm); cursor: pointer; }
.submit-btn:disabled { opacity: 0.5; }
.addr-item { display: flex; align-items: flex-start; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--border); cursor: pointer; }
.addr-item.selected { background: var(--accent-light); }
.addr-radio { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--border); display: flex; align-items: center; justify-content: center; margin-top: 2px; flex-shrink: 0; }
.radio-check { width: 10px; height: 10px; border-radius: 50%; background: var(--primary); }
.addr-info { flex: 1; }
.addr-contact { font-size: var(--text-sm); color: var(--text); }
.addr-full { font-size: var(--text-xs); color: var(--text-muted); margin-top: 4px; }
.default-tag { font-size: 11px; color: var(--primary); border: 1px solid var(--primary); padding: 1px 6px; border-radius: 8px; }
.addr-empty { text-align: center; padding: 24px; color: var(--text-dim); font-size: var(--text-sm); }
</style>
