import './theme.css';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router/index.js';
const app = createApp(App);
app.globalData.use(createPinia());
app.globalData.use(router);
app.globalData.mount('#app');
