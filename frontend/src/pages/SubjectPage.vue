<template>
  <v-container>
    <v-card class="pa-4 mb-6"><v-card-title>Subjects</v-card-title><v-row>
      <v-col cols="12" md="3"><v-text-field label="Subject name" v-model="form.name" /></v-col>
      <v-col cols="12" md="2"><v-text-field label="Code" v-model="form.code" /></v-col>
      <v-col cols="12" md="3"><v-select label="Semester" :items="semesters" item-title="name" item-value="_id" v-model="form.semester" /></v-col>
      <v-col cols="12" md="2"><v-select label="Professor" :items="professors" item-title="name" item-value="_id" v-model="form.professor" /></v-col>
      <v-col cols="12" md="2"><v-btn color="primary" block class="mt-2" @click="save">Add subject</v-btn></v-col>
    </v-row></v-card>
    <v-data-table :headers="headers" :items="items"><template #item.actions="{ item }"><v-btn icon title="Edit subject" @click="edit(item)"><v-icon>mdi-pencil</v-icon></v-btn><v-btn icon title="Delete subject" @click="remove(item._id)"><v-icon>mdi-delete</v-icon></v-btn></template></v-data-table>
    <v-dialog v-model="dialog" max-width="620"><v-card><v-card-title>Edit subject</v-card-title><v-card-text><v-text-field label="Subject name" v-model="editForm.name" /><v-text-field label="Code" v-model="editForm.code" /><v-select label="Semester" :items="semesters" item-title="name" item-value="_id" v-model="editForm.semester" /><v-select label="Professor" :items="professors" item-title="name" item-value="_id" v-model="editForm.professor" /></v-card-text><v-card-actions><v-btn @click="dialog = false">Cancel</v-btn><v-btn color="primary" @click="update">Update</v-btn></v-card-actions></v-card></v-dialog>
  </v-container>
</template>
<script setup>
import { reactive, ref, onMounted } from 'vue'; import axios from 'axios';
const api = axios.create({ baseURL: 'http://localhost:4000', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const items = ref([]); const semesters = ref([]); const professors = ref([]);
const form = reactive({ name: '', code: '', semester: null, professor: null });
const headers = [{ title: 'Code', key: 'code' }, { title: 'Subject', key: 'name' }, { title: 'Semester', key: 'semester.name' }, { title: 'Professor', key: 'professor.name' }, { title: 'Actions', key: 'actions', sortable: false }];
const dialog = ref(false); const editingId = ref(null); const editForm = reactive({ name: '', code: '', semester: null, professor: null });
const load = async () => { const [subjectResponse, semesterResponse, professorResponse] = await Promise.all([api.get('/academic/subjects'), api.get('/academic/semesters'), api.get('/academic/professors')]); items.value = subjectResponse.data; semesters.value = semesterResponse.data; professors.value = professorResponse.data; };
const save = async () => { await api.post('/academic/subjects', form); Object.assign(form, { name: '', code: '', semester: null, professor: null }); await load(); };
const edit = (item) => { editingId.value = item._id; Object.assign(editForm, { name: item.name, code: item.code, semester: item.semester?._id, professor: item.professor?._id }); dialog.value = true; };
const update = async () => { await api.put(`/academic/subjects/${editingId.value}`, editForm); dialog.value = false; await load(); };
const remove = async (id) => { if (confirm('Delete this subject?')) { await api.delete(`/academic/subjects/${id}`); await load(); } };
onMounted(load);
</script>
