<template>
  <div id="app-root" :class="{ 'has-sidebar': isDesktop, 'has-tabbar': isMobile && showTabBar }">
    <Sidebar v-if="isDesktop && !isLoginPage" />
    <main v-if="isDesktop && !isLoginPage" class="pc-content">
      <router-view />
    </main>
    <template v-if="!isDesktop || isLoginPage">
      <router-view />
      <TabBar v-if="showTabBar" />
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import TabBar from './components/TabBar.vue';
import Sidebar from './components/Sidebar.vue';

const route = useRoute();

const windowWidth = ref(window.innerWidth);
const onResize = () => { windowWidth.value = window.innerWidth; };
onMounted(() => window.addEventListener('resize', onResize));
onUnmounted(() => window.removeEventListener('resize', onResize));

const isDesktop = computed(() => windowWidth.value >= 768);
const isLoginPage = computed(() => route.name === 'Login');
const isMobile = computed(() => !isDesktop.value);

const showTabBar = computed(() => {
  return ['Home', 'Courses', 'Shop', 'Community', 'Profile'].some(
    name => route.name === name
  );
});
</script>

<style>
#app-root { min-height: 100vh; }
#app-root.has-tabbar { padding-bottom: 56px; }
#app-root.has-sidebar { padding-left: var(--sidebar-width); }

.pc-content {
  max-width: var(--pc-max-width);
  margin: 0 auto;
  padding: var(--pc-content-padding);
  min-height: 100vh;
}

@media (max-width: 767px) {
  .pc-content { display: none; }
}
</style>
