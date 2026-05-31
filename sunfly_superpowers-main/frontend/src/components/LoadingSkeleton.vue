<template>
  <div class="skeleton-grid" v-if="mode === 'card'">
    <div v-for="i in count" :key="i" class="skeleton-card">
      <div class="skeleton-cover"></div>
      <div class="skeleton-title"></div>
      <div class="skeleton-meta"></div>
    </div>
  </div>
  <div v-else-if="mode === 'list'" class="skeleton-list">
    <div v-for="i in count" :key="i" class="skeleton-item">
      <div class="skeleton-thumb"></div>
      <div class="skeleton-lines">
        <div class="skeleton-line long"></div>
        <div class="skeleton-line short"></div>
      </div>
    </div>
  </div>
  <div v-else class="skeleton-detail">
    <div class="skeleton-detail-cover"></div>
    <div class="skeleton-detail-title"></div>
    <div class="skeleton-detail-line"></div>
    <div class="skeleton-detail-line short"></div>
    <div class="skeleton-detail-line"></div>
  </div>
</template>

<script setup>
defineProps({
  mode: { type: String, default: 'card', validator: v => ['card', 'list', 'detail'].includes(v) },
  count: { type: Number, default: 4 },
});
</script>

<style scoped>
.skeleton-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

.skeleton-card {
  background: var(--surface);
  border-radius: var(--card-radius);
  overflow: hidden;
}

.skeleton-cover {
  width: 100%;
  padding-top: 133%;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-title {
  height: 14px;
  margin: var(--space-sm) var(--space-sm) 6px;
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-meta {
  height: 10px;
  margin: 0 var(--space-sm) var(--space-sm);
  width: 60%;
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-list {
  display: flex;
  flex-direction: column;
}

.skeleton-item {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.skeleton-thumb {
  width: 120px;
  height: 90px;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.skeleton-line {
  height: 12px;
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-line.long { width: 80%; }
.skeleton-line.short { width: 50%; }

.skeleton-detail {
  padding: var(--space-lg);
}

.skeleton-detail-cover {
  width: 100%;
  height: 200px;
  border-radius: var(--card-radius);
  margin-bottom: var(--space-lg);
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-detail-title {
  height: 20px;
  width: 60%;
  margin-bottom: var(--space-md);
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-detail-line {
  height: 12px;
  width: 100%;
  margin-bottom: var(--space-sm);
  border-radius: 4px;
  background: var(--surface-hover);
  background-image: linear-gradient(90deg, var(--surface-hover) 25%, var(--border-light) 50%, var(--surface-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-detail-line.short { width: 50%; }

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
