<template>
  <div class="user-page" v-if="user">
    <PageHeader :title="user.nickname" :show-back="true" />
    <div class="profile-card">
      <img :src="user.avatar || '/default-avatar.png'" class="avatar" />
      <div class="name">{{ user.nickname }} <span v-if="user.role === 'creator'" class="v-badge">V</span></div>
      <div class="bio">{{ user.bio || '这个人很懒，什么都没写' }}</div>
      <div class="stats">
        <span>{{ user.content_count || 0 }} 内容</span>
        <span>{{ user.follower_count || 0 }} 粉丝</span>
        <span>{{ user.following_count || 0 }} 关注</span>
      </div>
      <button class="follow-btn" :class="{ following: user.is_following }" @click="toggleFollow">
        {{ user.is_following ? '已关注' : '+ 关注' }}
      </button>
    </div>
    <LoadingSkeleton v-if="loading" mode="list" :count="3" />
    <template v-else>
      <ListCard v-for="item in contents" :key="item.id" :item="item" />
      <EmptyState v-if="!contents.length" icon="content" message="该用户还没有发布内容" />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getUserPage, followUser, unfollowUser } from '../api/users.js';
import ListCard from '../components/ListCard.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';
import { toast } from '../utils/toast.js';

const route = useRoute();
const user = ref(null);
const contents = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await getUserPage(route.params.id);
  user.value = res.data.user;
  contents.value = res.data.contents;
  loading.value = false;
});

async function toggleFollow() {
  if (!user.value) return;
  if (user.value.is_following) {
    await unfollowUser(user.value.id);
    user.value.is_following = false;
    user.value.follower_count = Math.max(0, (user.value.follower_count || 1) - 1);
    toast('已取消关注');
  } else {
    await followUser(user.value.id);
    user.value.is_following = true;
    user.value.follower_count = (user.value.follower_count || 0) + 1;
    toast('关注成功');
  }
}
</script>

<style scoped>
.profile-card { background: var(--surface); padding: var(--space-xl); text-align: center; }
.avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; background: var(--surface-hover); }
.name { font-size: var(--text-lg); font-weight: 600; margin: var(--space-sm) 0; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 2px 5px; border-radius: 4px; }
.bio { color: var(--text-muted); font-size: var(--text-sm); }
.stats { display: flex; justify-content: center; gap: var(--space-lg); margin-top: var(--space-md); }
.stats span { font-size: var(--text-sm); color: var(--text-secondary); }
.follow-btn { margin-top: var(--space-md); padding: 6px 24px; background: var(--primary); color: #fff; border: none; border-radius: 16px; font-size: var(--text-sm); cursor: pointer; }
.follow-btn.following { background: var(--surface-hover); color: var(--text-muted); border: 1px solid var(--border); }
</style>
