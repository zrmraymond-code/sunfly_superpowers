<template>
  <div class="feed-card" :class="{ featured: featured }" @click="$router.push(`/content/${item.id}`)">
    <div class="cover">
      <img :src="item.cover_image" :alt="item.title" loading="lazy" />
      <div class="cover-gradient"></div>
      <span v-if="item.type === 'video'" class="duration">{{ item.duration || '03:21' }}</span>
      <span v-if="item.tag" class="tag">{{ item.tag }}</span>
      <span v-if="featured && !item.tag" class="tag tag-featured">精选</span>
      <span v-if="item.type === 'video'" class="play-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="8,5 19,12 8,19"/></svg>
      </span>
    </div>
    <div class="info">
      <h3>{{ item.title }}</h3>
      <div class="meta">
        <span class="author">@{{ item.author_nickname }}</span>
        <span class="likes">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" fill="currentColor" transform="scale(0.9) translate(1,1)"/></svg>
          {{ formatCount(item.like_count || item.view_count) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: Object,
  featured: Boolean,
});

function formatCount(n) {
  if (!n) return '0';
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}
</script>

<style scoped>
.feed-card {
  background: var(--surface);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.2s;
  box-shadow: var(--shadow);
}

@media (hover: hover) {
  .feed-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(14, 50, 101, 0.1);
  }
}

.feed-card:active {
  transform: scale(0.97);
}

.cover {
  position: relative;
  width: 100%;
  padding-top: 56.25%;
  background: var(--surface-hover);
  overflow: hidden;
}

.featured .cover {
  padding-top: 56.25%;
}

.cover img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-gradient {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(to top, rgba(0,0,0,0.45), transparent);
}

.duration {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0,0,0,0.6);
  color: #fff;
  font-size: var(--text-xs);
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 4px;
  line-height: 1.4;
}

.featured .duration {
  background: var(--primary);
  padding: 3px 8px;
  font-size: var(--text-xs);
  border-radius: 4px;
}

.tag {
  position: absolute;
  top: 8px;
  left: 8px;
  background: var(--primary);
  color: #fff;
  font-size: var(--text-xs);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  line-height: 1.4;
}

.tag-featured {
  background: linear-gradient(135deg, var(--accent), var(--primary-light));
}

.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 36px;
  height: 36px;
  background: rgba(0,0,0,0.35);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.featured .play-icon {
  width: 52px;
  height: 52px;
  background: rgba(0,0,0,0.4);
}

.info {
  padding: var(--space-md) var(--space-sm) var(--space-md);
}

.info h3 {
  font-size: var(--text-base);
  font-weight: 600;
  margin-bottom: var(--space-sm);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--text);
  line-height: var(--lh-tight);
}

.meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: var(--text-sm);
  color: var(--text-muted);
}

.author {
  color: var(--text-secondary);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.likes {
  display: flex;
  align-items: center;
  gap: 3px;
  color: var(--text-muted);
  flex-shrink: 0;
}
</style>
