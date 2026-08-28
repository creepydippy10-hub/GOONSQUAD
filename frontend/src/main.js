import { createApp } from 'vue';
import App from './App.vue';
import { createRouter, createWebHistory } from 'vue-router';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';

import LoginPage from './pages/LoginPage.vue';
import StudentPage from './pages/StudentPage.vue';
import SemesterPage from './pages/SemesterPage.vue';
import CoursePage from './pages/CoursePage.vue';
import SubjectPage from './pages/SubjectPage.vue';
import ProfessorPage from './pages/ProfessorPage.vue';

const routes = [
  { path: '/', component: LoginPage },
  { path: '/students', component: StudentPage },
  { path: '/semesters', component: SemesterPage },
  { path: '/courses', component: CoursePage },
  { path: '/subjects', component: SubjectPage },
  { path: '/professors', component: ProfessorPage }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

const vuetify = createVuetify({
  components,
  directives,
  icons: {
    defaultSet: 'mdi'
  }
});

createApp(App).use(router).use(vuetify).mount('#app');
