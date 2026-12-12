/**
 * Titik Masuk (Entry Point) Aplikasi Frontend Vue 3
 * Menginisialisasi instance Vue, state management (Pinia), navigasi (Vue Router),
 * dan memuat CSS global (Tailwind CSS) sebelum dipasang ke elemen #app di index.html.
 */
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import App from './App.vue';
import './index.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia); // Aktifkan manajemen state global (auth store)
app.use(router); // Aktifkan sistem perpindahan halaman (routing)
app.mount('#app'); // Pasang aplikasi Vue ke DOM HTML
