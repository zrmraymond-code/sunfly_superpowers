<template>
  <header class="page-header" :class="[variant, { transparent }]">
    <div class="header-left">
      <button v-if="showBack" class="back-btn" @click="$router.back()">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <img v-if="showLogo && !showBack" src="/logo.png" alt="" class="header-logo" />
    </div>
    <div class="header-center">
      <h1 v-if="title" class="header-title">{{ title }}</h1>
      <slot></slot>
    </div>
    <div class="header-right">
      <slot name="actions"></slot>
    </div>
  </header>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'light', validator: v => ['dark', 'light'].includes(v) },
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: false },
  showLogo: { type: Boolean, default: false },
  transparent: { type: Boolean, default: false },
});
</script>

<style scoped>
.page-header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 var(--space-lg);
}

.page-header.light {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.page-header.dark {
  background: var(--header-bg);
}

.page-header.transparent {
  background: transparent;
  border-bottom: none;
}

.header-left {
  display: flex;
  align-items: center;
  min-width: 32px;
  flex-shrink: 0;
}

.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
}

.dark .back-btn {
  color: rgba(255,255,255,0.8);
}

.header-logo {
  width: 28px;
  height: 28px;
  object-fit: contain;
  border-radius: 6px;
}

.dark .header-logo {
  filter: drop-shadow(0 0 4px var(--primary-glow));
}

.header-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  gap: var(--space-sm);
}

.header-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dark .header-title {
  color: var(--header-text);
}

.header-right {
  display: flex;
  align-items: center;
  min-width: 32px;
  flex-shrink: 0;
  justify-content: flex-end;
}
</style>
