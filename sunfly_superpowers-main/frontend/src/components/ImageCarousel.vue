<template>
  <div class="image-carousel" v-if="images.length">
    <div class="carousel-track" ref="track" @scroll="onScroll" @touchstart="onTouchStart" @touchend="onTouchEnd">
      <img v-for="(img, i) in images" :key="i" :src="img" class="carousel-img" loading="lazy" />
    </div>
    <div class="carousel-dots" v-if="images.length > 1">
      <span v-for="(_, i) in images" :key="i" class="dot" :class="{ active: current === i }" @click="scrollTo(i)"></span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({ images: { type: Array, default: () => [] } });
const track = ref(null);
const current = ref(0);

function onScroll() {
  if (!track.value) return;
  const w = track.value.clientWidth;
  current.value = Math.round(track.value.scrollLeft / w);
}

let startX = 0;
function onTouchStart(e) { startX = e.touches[0].clientX; }
function onTouchEnd(e) {
  const dx = startX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 40) scrollTo(dx > 0 ? current.value + 1 : current.value - 1);
}

function scrollTo(i) {
  if (!track.value) return;
  track.value.scrollTo({ left: track.value.clientWidth * i, behavior: 'smooth' });
}
</script>

<style scoped>
.image-carousel { position: relative; background: var(--surface); }
.carousel-track { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.carousel-track::-webkit-scrollbar { display: none; }
.carousel-img { width: 100%; flex-shrink: 0; scroll-snap-align: start; object-fit: contain; max-height: 420px; display: block; }
.carousel-dots { display: flex; justify-content: center; gap: 6px; padding: 10px 0; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--border); transition: background 0.2s; cursor: pointer; }
.dot.active { background: var(--primary); width: 16px; border-radius: 3px; }
</style>
