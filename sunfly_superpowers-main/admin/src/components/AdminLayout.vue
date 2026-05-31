<template>
  <div class="admin-layout">
    <Sidebar />
    <main class="content"><router-view /></main>
  </div>
</template>

<script setup>
import Sidebar from './Sidebar.vue';
</script>

<style scoped>
.admin-layout { display: flex; min-height: 100vh; background: var(--bg); }
.content { flex: 1; padding: 24px; background: var(--bg); }
</style>
