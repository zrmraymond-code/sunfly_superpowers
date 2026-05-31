<template>
  <span class="star-rating" :title="rating + '分'">
    <svg v-for="i in 5" :key="i" width="14" height="14" viewBox="0 0 24 24" :fill="fillColor(i)">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/>
    </svg>
  </span>
</template>

<script setup>
const props = defineProps({ rating: { type: Number, default: 5 } });

function fillColor(i) {
  if (i <= props.rating) return '#FAAD14';
  if (i - 0.5 <= props.rating) return '#FAAD14';
  return 'var(--border)';
}
</script>
