<template>
  <div class="address-list-page">
    <PageHeader title="收货地址" :show-back="true" />
    <div class="addr-list">
      <div v-for="a in addresses" :key="a.id" class="addr-card">
        <div class="addr-info">
          <div class="addr-contact">{{ a.name }} <span class="addr-phone">{{ a.phone }}</span></div>
          <div class="addr-full">{{ a.province }} {{ a.city }} {{ a.district }} {{ a.detail }}</div>
        </div>
        <div class="addr-actions">
          <button class="action-btn" @click="editAddr(a)">编辑</button>
          <button class="action-btn danger" @click="handleDelete(a.id)">删除</button>
          <button v-if="!a.is_default" class="action-btn primary" @click="setDefault(a.id)">设为默认</button>
          <span v-else class="default-tag">默认</span>
        </div>
      </div>
      <EmptyState v-if="!addresses.length && !loading" icon="location" message="暂无收货地址" />
    </div>

    <div v-if="showForm" class="form-overlay">
      <div class="form-card">
        <h3>{{ editing ? '编辑地址' : '新建地址' }}</h3>
        <input v-model="form.name" placeholder="收货人姓名" />
        <input v-model="form.phone" placeholder="手机号码" maxlength="11" />
        <div class="addr-row">
          <input v-model="form.province" placeholder="省" />
          <input v-model="form.city" placeholder="市" />
          <input v-model="form.district" placeholder="区" />
        </div>
        <input v-model="form.detail" placeholder="详细地址" />
        <label class="default-label"><input type="checkbox" v-model="form.is_default" /> 设为默认地址</label>
        <div class="form-btns">
          <button class="cancel-btn" @click="closeForm">取消</button>
          <button class="submit-btn" @click="handleSave" :disabled="submitting">保存</button>
        </div>
      </div>
    </div>

    <button class="add-btn" @click="openForm">+ 新建地址</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getAddresses, createAddress, updateAddress, deleteAddress } from '../api/shop.js';
import PageHeader from '../components/PageHeader.vue';
import EmptyState from '../components/EmptyState.vue';
import { toast } from '../utils/toast.js';

const addresses = ref([]);
const loading = ref(true);
const showForm = ref(false);
const editing = ref(false);
const editId = ref(null);
const submitting = ref(false);
const form = ref({ name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: false });

onMounted(loadAddresses);

async function loadAddresses() {
  loading.value = true;
  const res = await getAddresses();
  addresses.value = res.data.addresses;
  loading.value = false;
}

function openForm() {
  editing.value = false;
  editId.value = null;
  form.value = { name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: false };
  showForm.value = true;
}

function editAddr(a) {
  editing.value = true;
  editId.value = a.id;
  form.value = { name: a.name, phone: a.phone, province: a.province, city: a.city, district: a.district, detail: a.detail, is_default: !!a.is_default };
  showForm.value = true;
}

function closeForm() {
  showForm.value = false;
}

async function handleSave() {
  const f = form.value;
  if (!f.name || !f.phone || !f.province || !f.city || !f.district || !f.detail) return toast('请填写完整');
  submitting.value = true;
  if (editing.value) {
    await updateAddress(editId.value, f);
    toast('地址已更新');
  } else {
    await createAddress(f);
    toast('地址已添加');
  }
  showForm.value = false;
  submitting.value = false;
  loadAddresses();
}

async function handleDelete(id) {
  await deleteAddress(id);
  toast('地址已删除');
  loadAddresses();
}

async function setDefault(id) {
  await updateAddress(id, { is_default: true });
  loadAddresses();
}
</script>

<style scoped>
.addr-list { padding: var(--space-sm) 0; }

.addr-card { background: var(--surface); padding: var(--space-md) var(--page-padding); border-bottom: 1px solid var(--border); }
.addr-contact { font-size: var(--text-sm); font-weight: 600; color: var(--text); }
.addr-phone { font-weight: 400; color: var(--text-secondary); margin-left: var(--space-sm); }
.addr-full { font-size: var(--text-xs); color: var(--text-muted); margin-top: 4px; line-height: 1.4; }
.addr-actions { display: flex; gap: var(--space-sm); margin-top: var(--space-sm); align-items: center; }
.action-btn { background: none; border: 1px solid var(--border); padding: 3px 10px; border-radius: 12px; font-size: var(--text-xs); color: var(--text-secondary); cursor: pointer; }
.action-btn.danger { color: var(--error); border-color: var(--error); }
.action-btn.primary { color: var(--primary); border-color: var(--primary); }
.default-tag { font-size: 11px; color: var(--primary); background: var(--accent-light); padding: 2px 8px; border-radius: 8px; }

.add-btn {
  display: block; width: 90%; margin: var(--space-lg) auto; padding: var(--space-md);
  background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; border: none;
  border-radius: var(--radius); font-size: var(--text-base); cursor: pointer; font-weight: 600;
}

.form-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: flex-end; z-index: 100; }
.form-card { background: var(--surface); border-radius: var(--radius-lg) var(--radius-lg) 0 0; padding: var(--space-lg); width: 100%; max-width: 480px; margin: 0 auto; }
.form-card h3 { font-size: var(--text-base); margin-bottom: var(--space-md); color: var(--text); }
.form-card input { width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: var(--radius); font-size: var(--text-sm); margin-bottom: var(--space-sm); box-sizing: border-box; background: var(--bg); color: var(--text); }
.addr-row { display: flex; gap: var(--space-sm); }
.addr-row input { flex: 1; }
.default-label { font-size: var(--text-xs); color: var(--text-muted); display: flex; align-items: center; gap: 4px; margin: var(--space-sm) 0; }
.form-btns { display: flex; gap: var(--space-sm); margin-top: var(--space-md); }
.cancel-btn { flex: 1; padding: 10px; border: 1px solid var(--border); border-radius: var(--radius); background: none; color: var(--text-secondary); cursor: pointer; }
.submit-btn { flex: 1; padding: 10px; background: var(--primary); color: #fff; border: none; border-radius: var(--radius); cursor: pointer; }
.submit-btn:disabled { opacity: 0.5; }
</style>
