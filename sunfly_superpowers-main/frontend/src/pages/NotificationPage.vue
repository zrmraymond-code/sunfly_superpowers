<template>
  <div class="notification-page">
    <PageHeader title="消息" :show-logo="true" />
    <div v-for="n in notifications" :key="n.id" class="notif-item" :class="{ unread: !n.is_read }">
      <span class="notif-icon" v-html="notifIcon(n.type)"></span>
      <div class="notif-body">
        <div class="notif-text">{{ notifText(n) }}</div>
        <div class="notif-time">{{ formatTime(n.created_at) }}</div>
      </div>
    </div>
    <EmptyState v-if="!notifications.length" icon="bell" message="暂无消息" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getNotifications, readAllNotifications } from '../api/users.js';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { formatTime } from '../utils/format.js';

const notifications = ref([]);

onMounted(async () => {
  const res = await getNotifications();
  notifications.value = res.data.notifications;
  await readAllNotifications();
});

function notifIcon(type) {
  const icons = {
    like: '<svg width="18" height="18" viewBox="0 0 24 24" fill="var(--primary)"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z"/></svg>',
    comment: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="var(--primary)" stroke-width="1.8"/></svg>',
    review_approved: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="var(--success)" stroke-width="1.8" stroke-linecap="round"/><polyline points="22 4 12 14.01 9 11.01" stroke="var(--success)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    review_rejected: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="var(--error)" stroke-width="1.8"/><path d="M15 9l-6 6M9 9l6 6" stroke="var(--error)" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  return icons[type] || icons.comment;
}

function notifText(n) {
  const map = {
    like: `${n.from_nickname || '有人'} 赞了你的内容`,
    comment: `${n.from_nickname || '有人'} 评论了你的内容`,
    review_approved: '你的内容审核通过',
    review_rejected: '你的内容审核未通过',
  };
  return map[n.type] || '你有一条新通知';
}

</script>

<style scoped>
.notif-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) var(--space-lg); background: var(--surface); border-bottom: 1px solid var(--border); }
.notif-item.unread { border-left: 3px solid var(--primary); background: var(--accent-light); }
.notif-icon { display: flex; flex-shrink: 0; }
.notif-body { flex: 1; }
.notif-text { font-size: var(--text-sm); color: var(--text); }
.notif-time { font-size: var(--text-xs); color: var(--text-dim); margin-top: 2px; }
</style>
