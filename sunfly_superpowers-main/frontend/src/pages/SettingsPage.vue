<template>
  <div class="settings-page">
    <PageHeader title="设置" :show-back="true" />
    <div class="menu-group">
      <div class="menu-item" @click="$router.push('/profile/edit')">
        <span>编辑资料</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="menu-item" @click="$router.push('/address')">
        <span>收货地址</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="menu-item" @click="$router.push('/orders')">
        <span>我的订单</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
    </div>

    <div class="menu-group">
      <div class="menu-item" v-if="user && user.role === 'creator'" @click="$router.push('/shop-admin')">
        <span>商城管理</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
    </div>

    <div class="menu-group">
      <div class="menu-item" @click="$router.push('/notifications')">
        <span>消息通知</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
    </div>

    <div class="menu-group about">
      <div class="menu-item no-arrow">
        <span>关于</span>
        <span class="about-text">飞钓社区 v1.0</span>
      </div>
    </div>

    <button class="logout-btn" @click="handleLogout">退出登录</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import PageHeader from '../components/PageHeader.vue';

const router = useRouter();
const authStore = useAuthStore();
const user = ref(null);

onMounted(async () => {
  await authStore.fetchUser();
  user.value = authStore.user;
});

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.menu-group { background: var(--surface); margin-top: var(--space-sm); }
.menu-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-md) var(--page-padding); border-bottom: 1px solid var(--border);
  cursor: pointer; font-size: var(--text-sm); color: var(--text);
}
.menu-item:last-child { border-bottom: none; }
.menu-item.no-arrow { cursor: default; }
.about-text { font-size: var(--text-xs); color: var(--text-dim); }

.logout-btn {
  display: block; width: 90%; margin: var(--space-xl) auto; padding: var(--space-md);
  background: none; border: 1px solid var(--border); border-radius: var(--radius);
  color: var(--error); font-size: var(--text-base); cursor: pointer;
}
</style>
