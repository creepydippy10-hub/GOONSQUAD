<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="4">
        <v-card class="pa-4">
          <v-card-title>Add student</v-card-title>
          <v-text-field label="Name" v-model="form.name" />
          <v-text-field label="Email" v-model="form.email" />
          <v-select label="Course" :items="courses" item-title="name" item-value="_id" v-model="form.courseId" />
          <v-btn color="primary" block @click="createStudent">Add student</v-btn>
        </v-card>
      </v-col>
      <v-col cols="12" md="8">
        <v-card>
          <v-card-title>Students</v-card-title>
          <v-card-text><v-text-field label="Search students" v-model="search" clearable /></v-card-text>
          <v-data-table :items="filteredStudents" :headers="headers" item-key="_id">
            <template #item.actions="{ item }">
              <v-btn icon title="Delete student" @click="deleteStudent(item._id)"><v-icon>mdi-delete</v-icon></v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup>
import { computed, reactive, ref, onMounted } from 'vue'; import axios from 'axios'; import { useRouter } from 'vue-router';
const router = useRouter(); const token = localStorage.getItem('token');
if (!token) router.push('/');
const api = axios.create({ baseURL: 'http://localhost:4000', headers: { Authorization: `Bearer ${token}` } });
const students = ref([]); const courses = ref([]); const search = ref('');
const form = reactive({ name: '', email: '', courseId: null });
const headers = [{ title: 'Name', key: 'name' }, { title: 'Email', key: 'email' }, { title: 'Course', key: 'courseId.name' }, { title: 'Actions', key: 'actions' }];
const load = async () => { const responses = await Promise.all([api.get('/students'), api.get('/academic/courses')]); students.value = responses[0].data; courses.value = responses[1].data; };
const createStudent = async () => { await api.post('/students', form); Object.assign(form, { name: '', email: '', courseId: null }); await load(); };
const deleteStudent = async (id) => { await api.delete(`/students/${id}`); await load(); };
const filteredStudents = computed(() => { const query = search.value.trim().toLowerCase(); return query ? students.value.filter((student) => [student.name, student.email, student.courseId?.name, student.semester?.name].join(' ').toLowerCase().includes(query)) : students.value; });
onMounted(load);
</script>
