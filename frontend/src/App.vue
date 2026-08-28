<template>
  <v-app>
    <v-app-bar v-if="isAuthenticated" color="primary">
      <v-app-bar-title>Student CRUD</v-app-bar-title>
      <v-btn v-for="link in links" :key="link.to" :to="link.to" variant="text">{{ link.label }}</v-btn>
      <v-btn variant="text" @click="logout">Logout</v-btn>
    </v-app-bar>
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const links = [
  { label: 'Students', to: '/students' },
  { label: 'Semesters & Enrollment', to: '/semesters' },
  { label: 'Courses', to: '/courses' },
  { label: 'Professors', to: '/professors' }
];
const isAuthenticated = computed(() => Boolean(localStorage.getItem('token')) && route.path !== '/');
const logout = () => { localStorage.removeItem('token'); router.push('/'); };
</script>

<style>
html, body, #app {
  min-height: 100%;
  margin: 0;
}
</style>
