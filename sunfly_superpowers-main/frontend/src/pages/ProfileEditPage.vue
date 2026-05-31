<template>
  <div class="profile-edit-page">
    <PageHeader title="编辑资料" :show-back="true" />
    <div class="form-card">
      <div class="avatar-row" @click="triggerUpload">
        <img :src="form.avatar || '/default-avatar.png'" class="avatar" />
        <div class="avatar-hint">点击更换头像</div>
        <input ref="fileInput" type="file" accept="image/*" hidden @change="handleFile" />
      </div>

      <div class="field">
        <label>昵称</label>
        <input v-model="form.nickname" type="text" placeholder="请输入昵称" maxlength="20" />
      </div>
      <div class="field">
        <label>简介</label>
        <textarea v-model="form.bio" placeholder="写一句话介绍自己" maxlength="200" rows="3"></textarea>
        <div class="char-count">{{ form.bio.length }}/200</div>
      </div>

      <button class="save-btn" :disabled="saving" @click="handleSave">
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { updateProfile } from '../api/users.js';
import client from '../api/client.js';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const router = useRouter();
const authStore = useAuthStore();
const fileInput = ref(null);
const saving = ref(false);

const form = ref({ nickname: '', avatar: '', bio: '' });

onMounted(async () => {
  await authStore.fetchUser();
  const u = authStore.user;
  if (u) {
    form.value.nickname = u.nickname || '';
    form.value.avatar = u.avatar || '';
    form.value.bio = u.bio || '';
  }
});

function triggerUpload() {
  fileInput.value.click();
}

async function handleFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return toast('图片不能超过5MB');
  const fd = new FormData();
  fd.append('file', file);
  const res = await client.post('/upload', fd);
  form.value.avatar = res.data.url;
}

async function handleSave() {
  if (!form.value.nickname.trim()) return toast('昵称不能为空');
  saving.value = true;
  try {
    await updateProfile({
      nickname: form.value.nickname.trim(),
      avatar: form.value.avatar,
      bio: form.value.bio.trim(),
    });
    await authStore.fetchUser();
    toast('保存成功');
    router.back();
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.form-card { background: var(--surface); padding: var(--space-lg); }

.avatar-row { display: flex; flex-direction: column; align-items: center; padding: var(--space-lg) 0; cursor: pointer; }
.avatar { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; background: var(--surface-hover); }
.avatar-hint { font-size: var(--text-xs); color: var(--primary); margin-top: var(--space-sm); }

.field { margin-bottom: var(--space-lg); }
.field label { display: block; font-size: var(--text-sm); color: var(--text-secondary); margin-bottom: var(--space-xs); font-weight: 500; }
.field input, .field textarea {
  width: 100%; padding: var(--space-md); border: 1px solid var(--border); border-radius: var(--radius);
  font-size: var(--text-base); background: var(--bg); color: var(--text); outline: none;
  box-sizing: border-box; transition: border-color 0.2s;
}
.field input:focus, .field textarea:focus { border-color: var(--primary); }
.char-count { text-align: right; font-size: var(--text-xs); color: var(--text-dim); margin-top: 2px; }

.save-btn {
  width: 100%; padding: var(--space-md); background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); cursor: pointer;
  font-weight: 600; transition: opacity 0.2s;
}
.save-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
