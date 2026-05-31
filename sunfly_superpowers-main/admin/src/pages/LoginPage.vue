<template>
  <div class="login-page">
    <div class="login-card">
      <h2>管理员登录</h2>
      <input v-model="phone" placeholder="手机号" />
      <input v-model="code" placeholder="验证码" />
      <button @click="handleLogin">登录</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { login } from '../api/admin.js';
const router = useRouter();
const phone = ref('');
const code = ref('');
async function handleLogin() {
  const res = await login(phone.value, code.value);
  if (res.data.user.role !== 'admin') return alert('非管理员账号');
  localStorage.setItem('admin_token', res.data.token);
  router.push('/');
}
</script>

<style scoped>
.login-page { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: var(--bg); }
.login-card { background: var(--surface); border: 1px solid var(--border); padding: 32px; border-radius: var(--radius-lg); width: 360px; box-shadow: var(--shadow), var(--shadow-glow); }
.login-card h2 { margin-bottom: 20px; text-align: center; color: var(--text); }
.login-card input { width: 100%; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius); margin-bottom: 12px; font-size: 14px; background: var(--bg); color: var(--text); outline: none; }
.login-card input:focus { border-color: var(--primary); box-shadow: 0 0 8px var(--primary-glow); }
.login-card button { width: 100%; padding: 12px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; border: none; border-radius: var(--radius); font-size: 16px; cursor: pointer; }
</style>
