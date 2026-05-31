<template>
  <div class="comment-list">
    <h4>评论 ({{ total }})</h4>
    <div v-for="c in comments" :key="c.id" class="comment">
      <img :src="c.user_avatar || '/default-avatar.png'" class="avatar" />
      <div class="body">
        <div class="name">{{ c.user_nickname }}</div>
        <div class="text">{{ c.body }}</div>
        <div class="time">{{ formatTime(c.created_at) }}</div>
      </div>
    </div>
    <div v-if="!comments.length" class="empty">暂无评论</div>
  </div>
</template>

<script setup>
defineProps({ comments: Array, total: Number });

function formatTime(t) {
  const d = new Date(t + 'Z');
  const now = Date.now();
  const diff = now - d.getTime();
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
  return d.toLocaleDateString();
}
</script>

<style scoped>
.comment-list { padding: 16px; background: var(--surface); margin-top: 8px; }
.comment-list h4 { color: var(--text); margin-bottom: 12px; font-size: 15px; }
.comment { display: flex; gap: 10px; padding: 12px 0; border-bottom: 1px solid var(--border); }
.avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--surface-hover); object-fit: cover; }
.body { flex: 1; }
.name { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
.text { font-size: 14px; margin: 4px 0; color: var(--text); }
.time { font-size: 11px; color: var(--text-dim); }
.empty { text-align: center; color: var(--text-muted); padding: 32px; font-size: 14px; }
</style>
