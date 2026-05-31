<template>
  <div class="profile-page">
    <PageHeader title="我的" :show-logo="true" />
    <div class="profile-card" v-if="user">
      <div class="avatar-row">
        <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
        <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
        <div class="bio">{{ user.bio || '这个人很懒，什么都没写' }}</div>
        <div class="profile-btns">
          <button class="edit-btn" @click="$router.push('/profile/edit')">编辑资料</button>
          <button class="settings-btn" @click="$router.push('/settings')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" stroke-width="1.8"/></svg>
          </button>
        </div>
      </div>
      <button v-if="user.role === 'user'" @click="applyCreator" class="apply-btn">申请认证创作者</button>
      <button v-if="user.role === 'creator'" @click="applyShopAdmin" class="apply-btn shop-admin-btn">申请成为店小二</button>
    </div>
    <div class="stats-row" v-if="user">
      <div class="stat"><strong>{{ user.content_count || 0 }}</strong><span>内容</span></div>
      <div class="stat" @click="$router.push('/orders')"><strong>{{ orderCount }}</strong><span>订单</span></div>
      <div class="stat" @click="$router.push('/settings')"><strong>{{ user.follower_count || 0 }}</strong><span>粉丝</span></div>
    </div>
    <div class="tabs">
      <button :class="{ active: tab === 'contents' }" @click="tab = 'contents'">我的发布</button>
      <button :class="{ active: tab === 'bookmarks' }" @click="tab = 'bookmarks'">我的收藏</button>
    </div>
    <LoadingSkeleton v-if="tabLoading" mode="list" :count="3" />
    <template v-else>
      <ListCard v-for="item in list" :key="item.id" :item="item" />
      <EmptyState v-if="!list.length" :icon="tab === 'contents' ? 'content' : 'bookmark'" :message="tab === 'contents' ? '还没有发布内容' : '还没有收藏内容'" />
    </template>
    <button class="logout" @click="handleLogout">退出登录</button>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { getUserProfile, getUserContents, getUserBookmarks, applyShopAdmin as applyShopAdminApi } from '../api/users.js';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import client from '../api/client.js';

const router = useRouter();
const authStore = useAuthStore();
const user = ref(null);
const tab = ref('contents');
const list = ref([]);
const tabLoading = ref(false);
const orderCount = ref(0);

onMounted(async () => {
  await authStore.fetchUser();
  user.value = authStore.user;
  loadTab();
});

async function loadTab() {
  tabLoading.value = true;
  const res = tab.value === 'contents' ? await getUserContents() : await getUserBookmarks();
  list.value = res.data.contents || res.data.bookmarks || [];
  tabLoading.value = false;
}

watch(tab, loadTab);

async function applyCreator() {
  await client.post('/users/me/apply-creator');
  await authStore.fetchUser();
  user.value = authStore.user;
}

async function applyShopAdmin() {
  await applyShopAdminApi();
  await authStore.fetchUser();
  user.value = authStore.user;
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.profile-card { background: var(--surface); padding: var(--space-xl); text-align: center; }
.avatar-row { display: flex; flex-direction: column; align-items: center; }
.avatar { width: 64px; height: 64px; border-radius: 50%; margin-bottom: var(--space-sm); object-fit: cover; background: var(--surface-hover); }
.name { font-size: var(--text-lg); font-weight: 600; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; vertical-align: middle; }
.bio { color: var(--text-muted); font-size: var(--text-sm); margin: var(--space-sm) 0; }
.profile-btns { display: flex; gap: var(--space-sm); margin-top: var(--space-sm); }
.edit-btn { padding: 5px var(--space-lg); background: none; border: 1px solid var(--primary); color: var(--primary); border-radius: 16px; font-size: var(--text-sm); cursor: pointer; }
.settings-btn { padding: 5px; background: none; border: 1px solid var(--border); border-radius: 50%; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; }
.apply-btn { padding: 6px var(--space-lg); background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; border: none; border-radius: 16px; font-size: var(--text-sm); cursor: pointer; margin-top: var(--space-sm); }

.stats-row { display: flex; background: var(--surface); border-top: 1px solid var(--border); }
.stat { flex: 1; text-align: center; padding: var(--space-md); cursor: pointer; }
.stat strong { display: block; font-size: var(--text-lg); color: var(--text); }
.stat span { font-size: var(--text-xs); color: var(--text-muted); }

.tabs { display: flex; background: var(--surface); margin-top: var(--space-sm); }
.tabs button { flex: 1; padding: var(--space-md); border: none; background: none; font-size: var(--text-sm); cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-muted); }
.tabs button.active { border-bottom-color: var(--primary); color: var(--primary); font-weight: 500; }

.logout { display: block; width: 90%; margin: var(--space-xl) auto; padding: var(--space-md); background: none; border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-muted); font-size: var(--text-base); cursor: pointer; }
</style>
