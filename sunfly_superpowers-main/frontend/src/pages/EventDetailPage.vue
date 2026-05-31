<template>
  <div class="event-detail" v-if="event">
    <PageHeader :title="event.title" :show-back="true" />
    <div class="event-info">
      <h2>{{ event.title }}</h2>
      <div class="meta">
        <div class="meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          {{ event.date }}
        </div>
        <div class="meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="11" r="3" stroke="currentColor" stroke-width="1.8"/></svg>
          {{ event.location }}
        </div>
        <div class="meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/></svg>
          {{ event.participant_count || 0 }}人参加
        </div>
      </div>
      <p class="desc">{{ event.description }}</p>
    </div>
    <div class="join-bar">
      <span class="fee" v-if="event.fee">¥{{ event.fee }}</span>
      <button class="join-btn" @click="handleJoin">参加活动</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getEvent, joinEvent } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const event = ref(null);

onMounted(async () => {
  const res = await getEvent(route.params.id);
  event.value = res.data.event;
});

async function handleJoin() {
  await joinEvent(event.value.id);
  toast('报名成功');
}
</script>

<style scoped>
.event-info { padding: var(--space-lg); background: var(--surface); }
.event-info h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); margin-bottom: var(--space-md); }
.meta { display: flex; flex-direction: column; gap: var(--space-sm); margin-bottom: var(--space-lg); }
.meta-item { display: flex; align-items: center; gap: var(--space-sm); font-size: var(--text-sm); color: var(--text-secondary); }
.desc { font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--lh-normal); }

.join-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: flex-end; gap: var(--space-lg); padding: var(--space-md) var(--page-padding); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-md) + env(safe-area-inset-bottom)); }
.fee { font-size: var(--text-lg); font-weight: 700; color: var(--price-color); }
.join-btn { padding: var(--space-md) var(--space-xl); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-base); font-weight: 600; cursor: pointer; }

@media (min-width: 768px) {
  .join-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
