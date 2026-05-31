<template>
  <div class="detail-page" v-if="content">
    <PageHeader :title="content.title" :show-back="true" />
    <div class="breadcrumb" v-if="content.category_name">
      <span @click="$router.push('/')">知识</span>
      <span v-if="content.parent_category_name"> &gt; {{ content.parent_category_name }}</span>
      <span v-if="content.category_name"> &gt; {{ content.category_name }}</span>
    </div>
    <div class="author-row">
      <img :src="content.author_avatar || '/default-avatar.png'" class="avatar" @click="$router.push(`/user/${content.user_id}`)" />
      <div class="author-info">
        <div class="name">{{ content.author_nickname }} <span v-if="content.author_role === 'creator'" class="v-badge">V</span></div>
        <div class="time">{{ formatTime(content.created_at) }}</div>
      </div>
      <button class="follow-btn">关注</button>
    </div>
    <div class="cover-image" v-if="content.cover_image">
      <img :src="content.cover_image" :alt="content.title" />
    </div>
    <div class="body" v-html="renderBody(content.body)"></div>
    <video v-if="content.type === 'video' && content.video_url" :src="content.video_url" controls class="video-player"></video>
    <div class="tags" v-if="content.tags">
      <span v-for="t in content.tags" :key="t.id" class="tag">{{ t.name }}</span>
    </div>
    <div class="actions">
      <button @click="handleLike" :class="{ active: content.is_liked }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 4 14.5 4 8.5 4 5.4 6.4 3 9.5 3c1.7 0 3.4.8 4.5 2.1C15.1 3.8 16.8 3 18.5 3 21.6 3 24 5.4 24 8.5 24 14.5 12 21 12 21z" :fill="content.is_liked ? 'var(--primary)' : 'none'" stroke="currentColor" stroke-width="1.8"/></svg>
        {{ content.like_count }}
      </button>
      <button @click="handleBookmark" :class="{ active: content.is_bookmarked }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 3h14a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" :fill="content.is_bookmarked ? 'var(--warning)' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
        {{ content.bookmark_count }}
      </button>
      <button @click="scrollToComment">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
        {{ content.comment_count }}
      </button>
      <button @click="handleShare">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        分享
      </button>
    </div>
    <CommentList :comments="comments" :total="content.comment_count" />
    <div class="comment-input-bar">
      <input v-model="commentText" placeholder="写评论..." @keyup.enter="handleComment" />
      <button @click="handleComment" :disabled="!commentText.trim()">发送</button>
    </div>
  </div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getContent, getComments, toggleLike, toggleBookmark, addComment } from '../api/contents.js';
import CommentList from '../components/CommentList.vue';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import PageHeader from '../components/PageHeader.vue';
import { formatTime } from '../utils/format.js';

const route = useRoute();
const content = ref(null);
const comments = ref([]);
const commentText = ref('');

onMounted(async () => {
  const res = await getContent(route.params.id);
  content.value = res.data.content;
  const cRes = await getComments(route.params.id);
  comments.value = cRes.data.comments;
});

function renderBody(body) {
  if (typeof body === 'string') body = JSON.parse(body);
  if (body.html) return body.html;
  if (body.text) return body.text.replace(/\n/g, '<br>');
  return '';
}

async function handleLike() {
  const res = await toggleLike(content.value.id);
  content.value.is_liked = res.data.liked;
  content.value.like_count += res.data.liked ? 1 : -1;
}

async function handleBookmark() {
  const res = await toggleBookmark(content.value.id);
  content.value.is_bookmarked = res.data.bookmarked;
  content.value.bookmark_count += res.data.bookmarked ? 1 : -1;
}

async function handleComment() {
  if (!commentText.value.trim()) return;
  await addComment(content.value.id, commentText.value);
  commentText.value = '';
  const cRes = await getComments(content.value.id);
  comments.value = cRes.data.comments;
  content.value.comment_count++;
}

function scrollToComment() { document.querySelector('.comment-list')?.scrollIntoView({ behavior: 'smooth' }); }
function handleShare() { navigator.share?.({ title: content.value.title, url: window.location.href }); }

</script>

<style scoped>
.detail-page { background: var(--bg); min-height: 100vh; padding-bottom: 60px; }
.breadcrumb { padding: var(--space-sm) var(--space-lg); background: var(--surface); font-size: var(--text-xs); color: var(--text-muted); border-bottom: 1px solid var(--border); }
.breadcrumb span { cursor: pointer; }

.author-row { display: flex; align-items: center; gap: 10px; padding: var(--space-lg); background: var(--surface); margin-bottom: 1px; }
.avatar { width: 42px; height: 42px; border-radius: 50%; background: var(--surface-hover); cursor: pointer; object-fit: cover; }
.author-info { flex: 1; overflow: hidden; }
.name { font-size: var(--text-base); font-weight: 600; color: var(--text); }
.v-badge { display: inline-block; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff; font-size: 10px; padding: 1px 5px; border-radius: 4px; vertical-align: middle; }
.time { font-size: var(--text-xs); color: var(--text-muted); }
.follow-btn { padding: 4px 14px; background: var(--primary); color: #fff; border: none; border-radius: 14px; font-size: var(--text-xs); cursor: pointer; }

.cover-image { background: var(--surface); }
.cover-image img { width: 100%; max-height: 400px; object-fit: cover; display: block; }

.body { padding: var(--space-lg); font-size: var(--text-base); line-height: var(--lh-relaxed); color: var(--text-secondary); background: var(--surface); margin-bottom: 1px; }
.body :deep(h3), .body :deep(h4) { color: var(--text); margin: var(--space-lg) 0 var(--space-sm); }
.body :deep(p) { margin: var(--space-sm) 0; }
.body :deep(ul) { padding-left: 20px; }

.video-player { width: 100%; max-height: 400px; }

.tags { padding: var(--space-md) var(--space-lg); display: flex; gap: var(--space-sm); flex-wrap: wrap; background: var(--surface); }
.tag { padding: 4px 12px; background: var(--accent-light); border: 1px solid var(--border-glow); border-radius: 16px; font-size: var(--text-xs); color: var(--primary-light); }

.actions { display: flex; justify-content: space-around; padding: var(--space-md) var(--space-lg); background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.actions button { display: flex; align-items: center; gap: 4px; background: none; border: none; font-size: var(--text-sm); cursor: pointer; padding: var(--space-sm); color: var(--text-muted); transition: color 0.2s; }
.actions button.active { color: var(--primary); }

.comment-input-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; gap: var(--space-sm); padding: var(--space-sm) var(--space-lg); background: var(--surface); border-top: 1px solid var(--border); z-index: 50; padding-bottom: calc(var(--space-sm) + env(safe-area-inset-bottom)); }
.comment-input-bar input { flex: 1; padding: 10px var(--space-md); border: 1px solid var(--border); border-radius: var(--radius); font-size: var(--text-sm); outline: none; background: var(--bg); }
.comment-input-bar input:focus { border-color: var(--primary); }
.comment-input-bar button { padding: 10px var(--space-lg); background: var(--primary); color: #fff; border: none; border-radius: var(--radius); font-size: var(--text-sm); cursor: pointer; }
.comment-input-bar button:disabled { opacity: 0.4; }

@media (min-width: 768px) {
  .comment-input-bar { left: var(--sidebar-width); max-width: calc(var(--pc-max-width) + var(--pc-content-padding)); }
}
</style>
