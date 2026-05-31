<template>
  <div class="group-detail-page" v-if="group">
    <PageHeader :title="group.name" :show-back="true" />
    <div class="group-header">
      <div class="group-icon">{{ group.name[0] }}</div>
      <h2>{{ group.name }}</h2>
      <p class="desc">{{ group.description || '暂无简介' }}</p>
      <div class="meta">{{ group.member_count || 0 }} 成员</div>
      <button class="action-btn" :class="{ joined: group.is_member }" @click="toggleJoin">
        {{ group.is_member ? '退出群聊' : '加入群聊' }}
      </button>
    </div>

    <div class="section-title">群成员</div>
    <div v-for="m in members" :key="m.id" class="member-item" @click="$router.push(`/user/${m.id}`)">
      <img :src="m.avatar || '/default-avatar.png'" class="member-avatar" />
      <span class="member-name">{{ m.nickname }}</span>
    </div>
    <EmptyState v-if="!members.length" icon="user" message="暂无成员" />
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getGroup, joinGroup, leaveGroup } from '../api/community.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const group = ref(null);
const members = ref([]);

onMounted(loadGroup);

async function loadGroup() {
  const res = await getGroup(route.params.id);
  group.value = res.data.group;
  members.value = res.data.members;
}

async function toggleJoin() {
  if (!group.value) return;
  if (group.value.is_member) {
    await leaveGroup(group.value.id);
    group.value.is_member = false;
    group.value.member_count = Math.max(0, (group.value.member_count || 1) - 1);
    toast('已退出群聊');
    loadGroup();
  } else {
    await joinGroup(group.value.id);
    group.value.is_member = true;
    group.value.member_count = (group.value.member_count || 0) + 1;
    toast('加入成功');
    loadGroup();
  }
}
</script>

<style scoped>
.group-header { background: var(--surface); padding: var(--space-xl); text-align: center; }
.group-icon { width: 64px; height: 64px; border-radius: 50%; background: var(--accent-light); color: var(--primary); display: inline-flex; align-items: center; justify-content: center; font-size: var(--text-xl); font-weight: 600; margin-bottom: var(--space-sm); }
h2 { font-size: var(--text-lg); font-weight: 600; color: var(--text); }
.desc { color: var(--text-secondary); font-size: var(--text-sm); margin: var(--space-sm) 0; }
.meta { color: var(--text-muted); font-size: var(--text-xs); margin-bottom: var(--space-md); }
.action-btn { padding: 8px var(--space-xl); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-sm); cursor: pointer; font-weight: 600; }
.action-btn.joined { background: var(--surface-hover); color: var(--text-muted); border: 1px solid var(--border); }

.section-title { padding: var(--space-md) var(--page-padding); font-size: var(--text-sm); font-weight: 600; color: var(--text-secondary); background: var(--bg); }

.member-item { display: flex; align-items: center; gap: var(--space-md); padding: var(--space-md) var(--page-padding); background: var(--surface); border-bottom: 1px solid var(--border); cursor: pointer; }
.member-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; background: var(--surface-hover); }
.member-name { font-size: var(--text-sm); color: var(--text); }
</style>
