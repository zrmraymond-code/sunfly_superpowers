<template>
  <div class="publish-page">
    <PageHeader title="发布内容" :show-back="true" />
    <ContentEditor @submit="handlePublish" />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import PageHeader from '../components/PageHeader.vue';
import ContentEditor from '../components/ContentEditor.vue';
import { createContent } from '../api/contents.js';

const router = useRouter();
async function handlePublish(data) {
  await createContent(data);
  router.push('/');
}
</script>
