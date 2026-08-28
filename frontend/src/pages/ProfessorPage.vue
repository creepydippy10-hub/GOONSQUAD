<template>
  <v-container>
    <v-card class="pa-4 mb-6"><v-card-title>Professors</v-card-title><v-row>
      <v-col cols="12" md="3"><v-text-field label="Name" v-model="form.name" /></v-col>
      <v-col cols="12" md="3"><v-text-field label="Email" v-model="form.email" /></v-col>
      <v-col cols="12" md="3"><v-text-field label="Department" v-model="form.department" /></v-col>
      <v-col cols="12" md="3"><v-btn color="primary" block class="mt-2" @click="save">Add professor</v-btn></v-col>
    </v-row></v-card>
    <v-data-table :headers="headers" :items="items"><template #item.actions="{ item }"><v-btn icon title="Edit professor" @click="edit(item)"><v-icon>mdi-pencil</v-icon></v-btn><v-btn icon title="Delete professor" @click="remove(item._id)"><v-icon>mdi-delete</v-icon></v-btn></template></v-data-table>
    <v-dialog v-model="dialog" max-width="520"><v-card><v-card-title>Edit professor</v-card-title><v-card-text><v-text-field label="Name" v-model="editForm.name" /><v-text-field label="Email" v-model="editForm.email" /><v-text-field label="Department" v-model="editForm.department" /></v-card-text><v-card-actions><v-btn @click="dialog = false">Cancel</v-btn><v-btn color="primary" @click="update">Update</v-btn></v-card-actions></v-card></v-dialog>
  </v-container>
</template>
<script setup>
import { reactive, ref, onMounted } from 'vue'; import axios from 'axios';
const api = axios.create({ baseURL: 'http://localhost:4000', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const items = ref([]); const form = reactive({ name: '', email: '', department: '' });
const headers = [{ title: 'Name', key: 'name' }, { title: 'Email', key: 'email' }, { title: 'Department', key: 'department' }, { title: 'Actions', key: 'actions', sortable: false }];
const dialog = ref(false); const editingId = ref(null); const editForm = reactive({ name: '', email: '', department: '' });
const load = async () => { items.value = (await api.get('/academic/professors')).data; };
const save = async () => { await api.post('/academic/professors', form); Object.assign(form, { name: '', email: '', department: '' }); await load(); };
const edit = (item) => { editingId.value = item._id; Object.assign(editForm, item); dialog.value = true; };
const update = async () => { await api.put(`/academic/professors/${editingId.value}`, editForm); dialog.value = false; await load(); };
const remove = async (id) => { if (confirm('Delete this professor?')) { await api.delete(`/academic/professors/${id}`); await load(); } };
onMounted(load);
</script>
