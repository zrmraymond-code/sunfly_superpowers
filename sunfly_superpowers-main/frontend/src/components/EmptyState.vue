<template>
  <div class="empty-state">
    <div class="empty-icon" v-html="icons[icon]"></div>
    <p class="empty-message">{{ message }}</p>
    <button v-if="action" class="empty-action" @click="$emit('action-click')">{{ action }}</button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: 'content' },
  message: { type: String, default: '暂无内容' },
  action: { type: String, default: '' },
});

defineEmits(['action-click']);

const icons = {
  content: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 8h10M7 12h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  search: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  bell: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.7 21a2 2 0 01-3.4 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  bookmark: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M5 3h14a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
};
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 40vh;
  transform: translateY(-50%);
}

.empty-icon {
  color: var(--text-dim);
  margin-bottom: var(--space-md);
}

.empty-message {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-bottom: var(--space-lg);
}

.empty-action {
  background: none;
  border: none;
  color: var(--primary);
  font-size: var(--text-sm);
  cursor: pointer;
  padding: var(--space-sm) var(--space-md);
}
</style>
