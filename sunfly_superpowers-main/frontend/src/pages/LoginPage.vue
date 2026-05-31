<template>
  <div class="login-page">
    <button class="back-btn" @click="$router.push('/')">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <div class="hero">
      <img src="/logo.png" alt="飞钓社区" class="logo-img" />
      <p class="tagline">探索飞钓的无限可能</p>
    </div>
    <div class="login-card">
      <div class="tabs">
        <button :class="{ active: mode === 'password' }" @click="mode = 'password'">密码登录</button>
        <button :class="{ active: mode === 'phone' }" @click="mode = 'phone'">验证码登录</button>
        <button :class="{ active: mode === 'register' }" @click="mode = 'register'">注册</button>
      </div>

      <div v-if="mode === 'password'" class="form">
        <input v-model="account" type="text" placeholder="手机号或昵称" />
        <input v-model="pwd" type="password" placeholder="请输入密码" />
        <button class="submit-btn" @click="handlePasswordLogin">登录</button>
      </div>

      <div v-if="mode === 'phone'" class="form">
        <input v-model="phone" type="tel" placeholder="请输入手机号" maxlength="11" />
        <div class="code-row">
          <input v-model="code" type="text" placeholder="验证码" maxlength="6" />
          <button :disabled="countdown > 0" @click="handleSendCode">
            {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
          </button>
        </div>
        <button class="submit-btn" @click="handlePhoneLogin">登录</button>
      </div>

      <div v-if="mode === 'register'" class="form">
        <input v-model="regAccount" type="text" placeholder="手机号（或设置昵称）" />
        <input v-model="regPwd" type="password" placeholder="设置密码（6位以上）" />
        <button class="submit-btn" @click="handleRegister">注册</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { sendCode } from '../api/auth.js';
import { toast } from '../utils/toast.js';

const mode = ref('password');
const router = useRouter();
const authStore = useAuthStore();

const account = ref('');
const pwd = ref('');

async function handlePasswordLogin() {
  if (!account.value || !pwd.value) return toast('请填写完整');
  await authStore.passwordLogin(account.value, pwd.value);
  router.push('/');
}

const phone = ref('');
const code = ref('');
const countdown = ref(0);

async function handleSendCode() {
  if (!/^1\d{10}$/.test(phone.value)) return toast('请输入正确手机号');
  await sendCode(phone.value);
  countdown.value = 60;
  const timer = setInterval(() => { countdown.value--; if (countdown.value <= 0) clearInterval(timer); }, 1000);
}

async function handlePhoneLogin() {
  if (!phone.value || !code.value) return toast('请填写完整');
  await authStore.phoneLogin(phone.value, code.value);
  router.push('/');
}

const regAccount = ref('');
const regPwd = ref('');

async function handleRegister() {
  if (!regAccount.value || !regPwd.value) return toast('请填写完整');
  if (regPwd.value.length < 6) return toast('密码至少6位');
  const nickname = /^1\d{10}$/.test(regAccount.value) ? '' : regAccount.value;
  await authStore.passwordRegister(regAccount.value, regPwd.value, nickname);
  router.push('/');
}
</script>

<style scoped>
.login-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 80px;
  min-height: 100vh;
  position: relative;
}
.back-btn {
  position: absolute;
  top: 16px;
  left: 16px;
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
}
.hero {
  text-align: center;
  margin-bottom: 28px;
}
.logo-img {
  width: 100px;
  height: 100px;
  object-fit: contain;
  filter: drop-shadow(0 0 24px var(--primary-glow));
  margin-bottom: 8px;
}
.tagline {
  color: var(--text-muted);
  font-size: 13px;
  letter-spacing: 2px;
}

.login-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px;
  width: 90%;
  max-width: 360px;
  box-shadow: var(--shadow), var(--shadow-glow);
}

.tabs {
  display: flex;
  border-bottom: 1px solid var(--border);
  margin-bottom: 20px;
}
.tabs button {
  flex: 1;
  padding: 10px 4px;
  border: none;
  background: none;
  font-size: 14px;
  color: var(--text-muted);
  cursor: pointer;
  transition: color 0.2s;
}
.tabs button.active {
  color: var(--primary);
  border-bottom: 2px solid var(--primary);
  margin-bottom: -1px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.form input {
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 15px;
  background: var(--bg);
  color: var(--text);
  outline: none;
  transition: border-color 0.2s;
}
.form input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 8px var(--primary-glow);
}
.form input::placeholder {
  color: var(--text-dim);
}

.code-row {
  display: flex;
  gap: 8px;
}
.code-row input { flex: 1; }
.code-row button {
  padding: 12px 16px;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  white-space: nowrap;
  cursor: pointer;
  font-size: 13px;
  transition: opacity 0.2s;
}
.code-row button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.submit-btn {
  padding: 12px;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
}
.submit-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px var(--primary-glow);
}
.submit-btn:active {
  transform: translateY(0);
}
</style>
