<template>
  <div class="community-page">
    <PageHeader title="社群" :show-logo="true" />
    <div class="community-tabs">
      <button v-for="t in ['群聊', '导钓', '活动']" :key="t" :class="{ active: tab === t }" @click="tab = t">{{ t }}</button>
    </div>

    <!-- Groups tab -->
    <LoadingSkeleton v-if="tab === '群聊' && loading" mode="list" :count="4" />
    <template v-if="tab === '群聊' && !loading">
      <div v-for="g in groups" :key="g.id" class="list-item" @click="$router.push(`/group/${g.id}`)">
        <div class="item-avatar">{{ g.name[0] }}</div>
        <div class="item-info">
          <div class="item-title">{{ g.name }}</div>
          <div class="item-meta">{{ g.member_count || 0 }}人</div>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 19l7-7-7-7" stroke="var(--text-dim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <EmptyState v-if="!groups.length" icon="content" message="暂无群聊" />
    </template>

    <!-- Guides tab -->
    <LoadingSkeleton v-if="tab === '导钓' && loading" mode="list" :count="4" />
    <template v-if="tab === '导钓' && !loading">
      <div v-for="g in guides" :key="g.id" class="list-item" @click="$router.push(`/guide/${g.id}`)">
        <img :src="g.avatar || '/default-avatar.png'" class="item-avatar-img" />
        <div class="item-info">
          <div class="item-title">{{ g.nickname }}</div>
          <div class="item-meta">{{ g.region }} · {{ g.rating || '5.0' }}分 · ¥{{ g.price }}/天</div>
        </div>
      </div>
      <EmptyState v-if="!guides.length" icon="search" message="暂无导钓" />
    </template>

    <!-- Events tab -->
    <LoadingSkeleton v-if="tab === '活动' && loading" mode="list" :count="4" />
    <template v-if="tab === '活动' && !loading">
      <div v-for="e in events" :key="e.id" class="list-item" @click="$router.push(`/event/${e.id}`)">
        <div class="item-avatar event-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="var(--primary)" stroke-width="1.8"/><path d="M16 2v4M8 2v4M3 10h18" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round"/></svg>
        </div>
        <div class="item-info">
          <div class="item-title">{{ e.title }}</div>
          <div class="item-meta">{{ e.date }} · {{ e.location }} · {{ e.participant_count || 0 }}人参加</div>
        </div>
      </div>
      <EmptyState v-if="!events.length" icon="search" message="暂无活动" />
    </template>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { getGroups, getGuides, getEvents } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const tab = ref('群聊');
const groups = ref([]);
const guides = ref([]);
const events = ref([]);
const loading = ref(false);

async function loadTab() {
  loading.value = true;
  if (tab.value === '群聊') {
    const res = await getGroups();
    groups.value = res.data.groups;
  } else if (tab.value === '导钓') {
    const res = await getGuides();
    guides.value = res.data.guides;
  } else {
    const res = await getEvents();
    events.value = res.data.events;
  }
  loading.value = false;
}

onMounted(loadTab);
watch(tab, loadTab);
</script>

<style scoped>
.community-tabs { display: flex; background: var(--surface); }
.community-tabs button { flex: 1; padding: var(--space-md); border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); }
.community-tabs button.active { border-bottom-color: var(--primary); color: var(--primary); font-weight: 500; }

.list-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.item-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--accent-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: var(--text-lg); font-weight: 600; flex-shrink: 0; }
.item-avatar-img { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex-shrink: 0; background: var(--surface-hover); }
.event-icon { background: var(--accent-light); }
.item-info { flex: 1; overflow: hidden; }
.item-title { font-size: var(--text-sm); font-weight: 500; color: var(--text); }
.item-meta { font-size: var(--text-xs); color: var(--text-muted); margin-top: 2px; }
</style>
