<template>
  <div class="product-edit">
    <PageHeader :title="isNew ? '新建商品' : '编辑商品'" :show-back="true">
      <template #actions>
        <button class="save-btn" @click="handleSave" :disabled="saving">{{ saving ? '保存中...' : '保存' }}</button>
      </template>
    </PageHeader>
    <div class="edit-form" v-if="form">
      <label>商品标题<input v-model="form.title" placeholder="商品名称" /></label>
      <label>描述<textarea v-model="form.description" placeholder="简要描述" rows="2"></textarea></label>
      <label>图片URL (一行一个)<textarea v-model="imagesText" placeholder="https://..." rows="3"></textarea></label>
      <div class="row"><label>价格(¥)<input v-model.number="form.price" type="number" /></label><label>原价(¥)<input v-model.number="form.original_price" type="number" /></label></div>
      <div class="row"><label>库存<input v-model.number="form.stock" type="number" /></label><label>发货地<input v-model="form.shipping_from" /></label></div>
      <label><input type="checkbox" v-model="form.free_shipping" :true-value="1" :false-value="0" /> 包邮</label>
      <label>规格 (JSON)<textarea v-model="specsText" rows="3" placeholder='[{"name":"颜色","values":["红","蓝"]}]'></textarea></label>
      <label>商品参数 (JSON)<textarea v-model="paramsText" rows="3" placeholder='{"品牌":"Sunfly","材质":"碳纤维"}'></textarea></label>
      <label>标签 (逗号分隔)<input v-model="badgesText" placeholder="新品,热卖" /></label>
      <label>3D模型URL<input v-model="form.model_3d_url" placeholder="https://...model.glb" /></label>
      <label>图文详情 (HTML)<textarea v-model="form.detail_html" rows="6" placeholder="<p>详情描述...</p>"></textarea></label>
      <label v-if="!isNew">状态
        <select v-model="form.status">
          <option value="published">已上架</option>
          <option value="draft">草稿</option>
          <option value="removed">已下架</option>
        </select>
      </label>
    </div>
    <LoadingSkeleton v-else mode="list" :count="5" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { adminGetProduct, adminCreateProduct, adminUpdateProduct } from '../api/shopAdmin.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const router = useRouter();
const isNew = computed(() => !route.params.id || route.params.id === 'new');
const form = ref(null);
const imagesText = ref('');
const specsText = ref('');
const paramsText = ref('');
const badgesText = ref('');
const saving = ref(false);

onMounted(async () => {
  if (isNew.value) {
    form.value = { title: '', description: '', price: 0, original_price: null, stock: 0, shipping_from: '', free_shipping: 0, model_3d_url: '', detail_html: '', status: 'published' };
  } else {
    const res = await adminGetProduct(route.params.id);
    const p = res.data.product;
    form.value = p;
    imagesText.value = (p.images ? JSON.parse(p.images) : []).join('\n');
    specsText.value = JSON.stringify(p.specs ? JSON.parse(p.specs) : [], null, 2);
    paramsText.value = JSON.stringify(p.params ? JSON.parse(p.params) : {}, null, 2);
    badgesText.value = (p.badges ? JSON.parse(p.badges) : []).join(',');
  }
});

async function handleSave() {
  saving.value = true;
  const data = {
    ...form.value,
    images: imagesText.value ? imagesText.value.split('\n').filter(Boolean) : [],
    specs: specsText.value,
    params: paramsText.value,
    badges: badgesText.value ? badgesText.value.split(',').map(s => s.trim()).filter(Boolean) : [],
  };
  try {
    if (isNew.value) await adminCreateProduct(data);
    else await adminUpdateProduct(route.params.id, data);
    toast('保存成功');
    router.replace('/shop-admin/products');
  } catch { toast('保存失败'); }
  saving.value = false;
}
</script>

<style scoped>
.save-btn { background: var(--primary); color: #fff; border: none; padding: 6px 14px; border-radius: 16px; font-size: var(--text-xs); cursor: pointer; }
.save-btn:disabled { opacity: 0.5; }
.edit-form { padding: 12px var(--page-padding); display: flex; flex-direction: column; gap: 12px; }
.edit-form label { font-size: var(--text-sm); color: var(--text-muted); display: flex; flex-direction: column; gap: 4px; }
.edit-form input, .edit-form textarea, .edit-form select { padding: 8px; border: 1px solid var(--border); border-radius: 4px; font-size: var(--text-sm); }
.row { display: flex; gap: 12px; }
.row label { flex: 1; }
</style>
