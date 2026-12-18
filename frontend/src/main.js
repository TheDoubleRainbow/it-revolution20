import { createApp } from 'vue';
import Buefy from 'buefy';
import 'buefy/dist/css/buefy.css';
import VueApexCharts from 'vue3-apexcharts';
import App from './App.vue';
import router from './router';
import store from './store';

createApp(App)
  .use(Buefy)
  .use(VueApexCharts)
  .use(router)
  .use(store)
  .mount('#app');
