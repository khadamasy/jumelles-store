import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { purgeSensitiveBrowserStorage } from './stores/auth';
// Polices hébergées sur le site (plus de chargement depuis Google : CSP stricte, rien d'externe)
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './styles/variables.css';
import './style.css';

purgeSensitiveBrowserStorage();

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount('#app');

