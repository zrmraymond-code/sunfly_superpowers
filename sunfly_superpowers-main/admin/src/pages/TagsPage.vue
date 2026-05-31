<template>
  <div class="tags-page">
    <h2>标签管理</h2>
    <div class="add-row"><input v-model="newTag" placeholder="新标签名" /><button @click="handleAdd">添加</button></div>
    <div class="tag-list"><span v-for="t in tags" :key="t.id" class="tag">{{ t.name }} <button @click="handleDelete(t.id)">×</button></span></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getTags } from '../api/admin.js';
import client from '../api/client.js';
const tags = ref([]);
const newTag = ref('');
onMounted(async () => { const r = await getTags(); tags.value = r.data.tags; });
async function handleAdd() { if (!newTag.value) return; await client.post('/admin/tags', { name: newTag.value }); newTag.value = ''; const r = await getTags(); tags.value = r.data.tags; }
async function handleDelete(id) { await client.delete(`/admin/tags/${id}`); const r = await getTags(); tags.value = r.data.tags; }
</script>
