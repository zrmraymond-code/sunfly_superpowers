<template>
  <div class="list-card" @click="$router.push(to || `/content/${item.id}`)">
    <img :src="item.cover_image" :alt="item.title" class="thumbnail" loading="lazy" />
    <div class="info">
      <h3 class="title">{{ item.title }}</h3>
      <div class="meta">
        <span class="author">@{{ item.author_nickname }}</span>
        <span class="likes">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" fill="currentColor" transform="scale(0.9) translate(1,1)"/></svg>
          {{ item.like_count || 0 }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true },
  to: { type: String, default: '' },
});
</script>

<style scoped>
.list-card {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  transition: background 0.15s;
}

.list-card:active {
  background: var(--surface-hover);
}

.thumbnail {
  width: 120px;
  height: 90px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  flex-shrink: 0;
  background: var(--surface-hover);
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.title {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text);
  line-height: var(--lh-tight);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: var(--space-sm);
}

.meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.author {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.likes {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}
</style>
