<template>
  <div class="fish-detail" v-if="fish">
    <PageHeader :title="fish.name" :show-back="true" />
    <div class="chart-section" v-if="treeData">
      <div ref="chartRef" :style="{ height: chartHeight + 'px' }"></div>
    </div>

    <!-- Fish info card -->
    <div class="info-card" v-if="fish.habits || fish.region || fish.season">
      <div class="info-grid">
        <div class="info-cell" v-if="fish.habits">
          <span class="cell-label">习性</span>
          <span class="cell-value">{{ fish.habits }}</span>
        </div>
        <div class="info-cell" v-if="fish.region">
          <span class="cell-label">分布</span>
          <span class="cell-value">{{ fish.region }}</span>
        </div>
        <div class="info-cell" v-if="fish.season">
          <span class="cell-label">季节</span>
          <span class="cell-value">{{ fish.season }}</span>
        </div>
        <div class="info-cell" v-if="fish.water_type">
          <span class="cell-label">水域</span>
          <span class="cell-value">{{ fish.water_type }}</span>
        </div>
      </div>
    </div>

    <EmptyState v-if="!treeData && !loading" icon="search" message="暂无关联数据" />
  </div>
  <div v-else-if="error" class="error-msg">{{ error }}</div>
  <LoadingSkeleton v-else mode="list" :count="5" />
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as echarts from 'echarts';
import { getCategory, getFishFlies } from '../api/categories.js';
import LoadingSkeleton from '../components/LoadingSkeleton.vue';
import EmptyState from '../components/EmptyState.vue';
import PageHeader from '../components/PageHeader.vue';

const route = useRoute();
const router = useRouter();
const fish = ref(null);
const loading = ref(true);
const error = ref('');
const chartRef = ref(null);
const treeData = ref(null);
let chart = null;

const cs = {
  accent: '', primary: '', primaryLight: '', text: '', textSecondary: '', textMuted: '', border: '',
};

function readCssVars() {
  const s = getComputedStyle(document.documentElement);
  cs.accent = s.getPropertyValue('--accent').trim() || '#E9C30A';
  cs.primary = s.getPropertyValue('--primary').trim() || '#0E3265';
  cs.primaryLight = s.getPropertyValue('--primary-light').trim() || '#1A4A8A';
  cs.text = s.getPropertyValue('--text').trim() || '#1A1D24';
  cs.textSecondary = s.getPropertyValue('--text-secondary').trim() || '#4A4F5A';
  cs.textMuted = s.getPropertyValue('--text-muted').trim() || '#8A8F98';
  cs.border = s.getPropertyValue('--border').trim() || '#E8EAEF';
}

const chartHeight = computed(() => {
  if (!treeData.value) return 500;
  let leafCount = 0;
  for (const c of treeData.value.children || []) {
    leafCount += (c.children || []).length;
  }
  return Math.max(400, 180 + leafCount * 90 + (treeData.value.children?.length || 0) * 100);
});

function shortName(t) {
  if (!t) return '';
  const m = t.match(/^([^（(]+)/);
  return (m ? m[1] : t.substring(0, 8)).trim();
}

function buildTree(fishData, fliesData) {
  const groups = {};
  for (const f of fliesData) {
    const cat = f.tying_category || '其他';
    if (!groups[cat]) groups[cat] = { name: cat, flies: [], tyingId: f.tying_category_id || 15, tyingCover: f.tying_cover || '' };
    groups[cat].flies.push(f);
  }

  return {
    name: fishData.name,
    image: fishData.cover_image || '/default-avatar.png',
    symbol: 'image://' + (fishData.cover_image || '/default-avatar.png'),
    symbolSize: [80, 80],
    itemStyle: { borderColor: cs.accent, borderWidth: 3, borderRadius: 12 },
    label: { color: cs.primary, fontWeight: 'bold', fontSize: 14, position: 'bottom', distance: 6 },
    children: Object.values(groups).map(g => ({
      name: g.name,
      tyingId: g.tyingId,
      image: g.tyingCover || '/default-avatar.png',
      symbol: 'image://' + (g.tyingCover || '/default-avatar.png'),
      symbolSize: [80, 80],
      itemStyle: { borderColor: cs.primaryLight, borderWidth: 2, borderRadius: 10 },
      label: { color: cs.text, fontWeight: 'bold', fontSize: 12, position: 'bottom', distance: 4 },
      children: g.flies.map(f => ({
        name: shortName(f.title),
        fullName: f.title,
        contentId: f.id,
        image: f.cover_image || '/default-avatar.png',
        symbol: 'image://' + (f.cover_image || '/default-avatar.png'),
        symbolSize: [56, 56],
        itemStyle: { borderColor: cs.accent, borderWidth: 2, borderRadius: 8 },
        label: { color: cs.textSecondary, fontSize: 10, position: 'bottom', distance: 4 },
      })),
    })),
  };
}

function renderChart() {
  if (!chartRef.value || !treeData.value) return;
  if (!cs.accent) readCssVars();
  if (chart) chart.dispose();
  chart = echarts.init(chartRef.value);

  const isMobile = window.innerWidth < 768;
  const imgSize = isMobile ? 120 : 180;

  chart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#fff',
      borderColor: cs.accent,
      borderWidth: 1,
      padding: 12,
      textStyle: { color: cs.text, fontSize: 13 },
      formatter(p) {
        const d = p.data;
        if (d.contentId) {
          const imgHtml = '<div style="text-align:center">' +
            '<img src="' + d.image + '" style="width:' + imgSize + 'px;height:' + imgSize + 'px;object-fit:cover;border-radius:12px;margin-bottom:8px"/><br/>' +
            '<b>' + (d.fullName || d.name) + '</b><br/>' +
            '<span style="color:' + cs.textMuted + ';font-size:11px">点击查看完整绑制教程 →</span></div>';
          return imgHtml;
        }
        if (d.tyingId) {
          return '<div style="text-align:center">' +
            '<img src="' + d.image + '" style="width:100px;height:100px;object-fit:contain;margin-bottom:4px"/><br/>' +
            '<b>' + d.name + '</b><br/>' +
            '<span style="color:' + cs.textMuted + ';font-size:11px">点击查看该分类 →</span></div>';
        }
        return '<div style="text-align:center">' +
          '<img src="' + d.image + '" style="width:100px;height:100px;object-fit:cover;border-radius:12px;margin-bottom:4px"/><br/>' +
          '<b>' + d.name + '</b></div>';
      },
    },
    series: [{
      type: 'tree',
      data: [treeData.value],
      top: '3%', left: '5%', bottom: '3%', right: '5%',
      orient: 'vertical',
      edgeShape: 'curve',
      edgeForkPosition: '50%',
      initialTreeDepth: 3,
      roam: true,
      lineStyle: { width: 2, color: cs.border },
      label: { position: 'bottom', distance: 4, fontSize: 11, color: cs.textMuted },
      leaves: { label: { position: 'bottom', distance: 4, fontSize: 10, color: cs.textMuted } },
      expandAndCollapse: false,
      animationDuration: 500,
    }],
  });

  chart.on('click', p => {
    if (p.data.contentId) router.push('/content/' + p.data.contentId);
    else if (p.data.tyingId) router.push('/knowledge/' + p.data.tyingId);
  });
}

onMounted(async () => {
  try {
    const id = route.params.id;
    const [catRes, fliesRes] = await Promise.all([getCategory(id), getFishFlies(id)]);
    fish.value = catRes.data.category;
    if (fliesRes.data.flies.length) {
      treeData.value = buildTree(fish.value, fliesRes.data.flies);
      await nextTick();
      renderChart();
    }
  } catch (e) { error.value = '加载失败: ' + e.message; }
  finally { loading.value = false; }
});

let resizeTimer;
const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => chart?.resize(), 200); };
window.addEventListener('resize', onResize);

onUnmounted(() => { chart?.dispose(); chart = null; window.removeEventListener('resize', onResize); });
</script>

<style scoped>
.chart-section { background: var(--surface); margin-top: var(--space-sm); padding: var(--space-sm); }
.info-card { background: var(--surface); margin-top: var(--space-sm); padding: var(--space-lg); }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-md); }
@media (max-width: 480px) { .info-grid { grid-template-columns: 1fr; } }
.cell-label { display: block; font-size: var(--text-xs); color: var(--text-muted); margin-bottom: 2px; }
.cell-value { font-size: var(--text-sm); color: var(--text); line-height: var(--lh-tight); }
.error-msg { text-align: center; padding: var(--space-xl); color: var(--error); font-size: var(--text-sm); }
</style>
