<template>
  <aside class="sidebar">
    <div class="logo-section">
      <img src="/logo.png" class="logo-img" />
      <span class="logo-text">管理后台</span>
    </div>
    <nav>
      <router-link to="/">📊 数据概览</router-link>
      <router-link to="/review">📋 内容审核</router-link>
      <router-link to="/users">👥 用户管理</router-link>
      <router-link to="/tags">🏷️ 标签管理</router-link>
    </nav>
    <button class="logout" @click="logout">退出</button>
  </aside>
</template>

<script setup>
function logout() { localStorage.removeItem('admin_token'); window.location.href = '/login'; }
</script>

<style scoped>
.sidebar {
  width: 220px;
  background: linear-gradient(180deg, var(--surface-elevated), var(--surface));
  border-right: 1px solid var(--border);
  color: var(--text);
  padding: 20px 0;
  display: flex;
  flex-direction: column;
}
.logo-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 20px 20px;
  border-bottom: 1px solid var(--border);
}
.logo-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
  filter: drop-shadow(0 0 10px var(--primary-glow));
}
.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 1px;
}
nav {
  flex: 1;
  padding: 12px 0;
}
nav a {
  display: block;
  padding: 12px 20px;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}
nav a:hover {
  color: var(--text);
  background: var(--surface-hover);
}
nav a.router-link-active {
  color: var(--primary);
  background: var(--accent-light);
  border-left-color: var(--primary);
}
.logout {
  margin: 20px;
  padding: 8px;
  background: var(--surface-hover);
  color: var(--text-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: 0.2s;
}
.logout:hover {
  border-color: var(--error);
  color: var(--error);
}
</style>
