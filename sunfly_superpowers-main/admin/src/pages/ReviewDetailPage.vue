<template>
  <div class="review-detail" v-if="content">
    <h2>{{ content.title }}</h2>
    <div class="meta">作者: {{ content.author_nickname }} | {{ content.created_at }}</div>
    <div class="body" v-html="bodyHtml"></div>
    <video v-if="content.video_url" :src="content.video_url" controls style="max-width:100%"></video>
    <div class="actions" v-if="content.status === 'pending'">
      <button class="approve" @click="review('approve')">✅ 通过</button>
      <div><textarea v-model="reason" placeholder="拒绝原因（可选）"></textarea></div>
      <button class="reject" @click="review('reject')">❌ 拒绝</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { reviewContent } from '../api/admin.js';
import client from '../api/client.js';

const route = useRoute();
const router = useRouter();
const content = ref(null);
const reason = ref('');

function getContent(id) { return client.get(`/contents/${id}`); }

onMounted(async () => {
  const r = await getContent(route.params.id);
  content.value = r.data.content;
});

const bodyHtml = computed(() => {
  let b = content.value.body;
  if (typeof b === 'string') b = JSON.parse(b);
  return b.html || (b.text || '').replace(/\n/g, '<br>');
});

async function review(action) {
  await reviewContent(content.value.id, action, reason.value);
  router.push('/review');
}
</script>
