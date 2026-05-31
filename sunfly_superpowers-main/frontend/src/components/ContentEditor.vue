<template>
  <div class="editor">
    <input v-model="title" class="title-input" placeholder="请输入标题..." />
    <div class="mode-switch">
      <button :class="{ active: !richMode }" @click="richMode = false">轻量</button>
      <button :class="{ active: richMode }" @click="richMode = true">富文本</button>
    </div>
    <textarea v-if="!richMode" v-model="bodyText" class="body-input" placeholder="分享你的飞钓经历..." rows="8"></textarea>
    <div v-else class="rich-body" contenteditable="true" ref="richEditor" @input="onRichInput" placeholder="分享你的飞钓经历..."></div>
    <div class="upload-area">
      <input type="file" accept="image/*" @change="onImageUpload" ref="imageInput" hidden />
      <input type="file" accept="video/*" @change="onVideoUpload" ref="videoInput" hidden />
      <button @click="$refs.imageInput.click()">📷 图片</button>
      <button @click="$refs.videoInput.click()">🎬 视频</button>
    </div>
    <div v-if="coverPreview" class="cover-preview">
      <img :src="coverPreview" />
    </div>
    <div class="tags-row">
      <span v-for="t in allTags" :key="t.id" class="tag" :class="{ selected: selectedTags.includes(t.id) }" @click="toggleTag(t.id)">{{ t.name }}</span>
    </div>
    <button class="submit" @click="handleSubmit" :disabled="!title">提交审核</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { uploadFile } from '../api/contents.js';
import client from '../api/client.js';

const title = ref('');
const bodyText = ref('');
const richMode = ref(false);
const richEditor = ref(null);
const coverPreview = ref('');
const coverUrl = ref('');
const videoUrl = ref('');
const allTags = ref([]);
const selectedTags = ref([]);

onMounted(async () => {
  const res = await client.get('/tags');
  allTags.value = res.data.tags;
});

function toggleTag(id) {
  const idx = selectedTags.value.indexOf(id);
  if (idx > -1) selectedTags.value.splice(idx, 1);
  else selectedTags.value.push(id);
}

function onRichInput() { /* body from richEditor.innerHTML */ }

async function onImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const res = await uploadFile(file);
  coverUrl.value = res.data.url;
  coverPreview.value = res.data.url;
}

async function onVideoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const res = await uploadFile(file);
  videoUrl.value = res.data.url;
}

const emit = defineEmits(['submit']);
async function handleSubmit() {
  const body = richMode.value
    ? { html: richEditor.value?.innerHTML || '' }
    : { text: bodyText.value };
  emit('submit', {
    title: title.value,
    body: JSON.stringify(body),
    type: videoUrl.value ? 'video' : 'article',
    cover_image: coverUrl.value,
    video_url: videoUrl.value,
    tag_ids: selectedTags.value,
  });
}
</script>

<style scoped>
.editor { padding: 16px; }
.title-input { width: 100%; padding: 12px 0; border: none; font-size: 18px; background: transparent; color: var(--text); border-bottom: 1px solid var(--border); outline: none; }
.title-input::placeholder { color: var(--text-dim); }
.mode-switch { display: flex; gap: 8px; margin: 12px 0; }
.mode-switch button { padding: 4px 16px; border: 1px solid var(--primary); border-radius: 16px; background: none; color: var(--primary-light); cursor: pointer; font-size: 13px; transition: 0.2s; }
.mode-switch button.active { background: var(--primary); color: #fff; }
.body-input { width: 100%; padding: 12px 0; border: none; outline: none; font-size: 15px; resize: none; background: transparent; color: var(--text); }
.body-input::placeholder { color: var(--text-dim); }
.rich-body { min-height: 200px; padding: 12px 0; outline: none; font-size: 15px; color: var(--text); }
.rich-body:empty::before { content: '分享你的飞钓经历...'; color: var(--text-dim); }
.upload-area { display: flex; gap: 12px; margin: 12px 0; }
.upload-area button { padding: 8px 16px; background: var(--surface-hover); border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; font-size: 14px; color: var(--text-secondary); }
.cover-preview img { width: 100%; max-height: 200px; object-fit: cover; border-radius: var(--radius); margin: 8px 0; border: 1px solid var(--border); }
.tags-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.tag { padding: 4px 12px; background: var(--surface-hover); border: 1px solid var(--border); border-radius: 16px; font-size: 12px; cursor: pointer; color: var(--text-muted); transition: 0.2s; }
.tag.selected { background: var(--primary); color: #fff; border-color: var(--primary); }
.submit { width: 100%; padding: 14px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; border: none; border-radius: var(--radius); font-size: 16px; cursor: pointer; margin-top: 16px; transition: transform 0.15s, box-shadow 0.15s; }
.submit:active { transform: scale(0.98); }
.submit:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
