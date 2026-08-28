<template>
  <v-container>
    <v-card class="pa-4 mb-6">
      <v-card-title>Semesters &amp; Enrollment</v-card-title>
      <v-row>
        <v-col cols="12" md="4"><v-text-field label="Semester name" v-model="semesterForm.name" /></v-col>
        <v-col cols="12" md="3"><v-text-field label="Start date" type="date" v-model="semesterForm.startDate" /></v-col>
        <v-col cols="12" md="3"><v-text-field label="End date" type="date" v-model="semesterForm.endDate" /></v-col>
        <v-col cols="12" md="2"><v-btn color="primary" block class="mt-2" @click="saveSemester">Create semester</v-btn></v-col>
      </v-row>
    </v-card>

    <v-row>
      <v-col cols="12" md="5">
        <v-card class="pa-4">
          <v-card-title>Configure a semester</v-card-title>
          <v-select label="Semester" :items="semesters" item-title="name" item-value="_id" v-model="selectedSemesterId" />
          <v-text-field label="Subject name" v-model="subjectForm.name" />
          <v-text-field label="Subject code" v-model="subjectForm.code" />
          <v-select label="Professor" :items="professors" item-title="name" item-value="_id" v-model="subjectForm.professor" />
          <v-btn color="primary" block @click="addSubject" :disabled="!selectedSemesterId">Add subject to semester</v-btn>
          <v-divider class="my-5" />
          <v-list density="compact">
            <v-list-subheader>Subjects in this semester</v-list-subheader>
            <v-list-item v-for="subject in semesterSubjects" :key="subject._id" :title="`${subject.code} - ${subject.name}`" :subtitle="subject.professor?.name || 'No professor'">
              <template #append><v-btn icon title="Delete subject" @click="removeSubject(subject._id)"><v-icon>mdi-delete</v-icon></v-btn></template>
            </v-list-item>
            <v-list-item v-if="!semesterSubjects.length" title="No subjects added yet" />
          </v-list>
        </v-card>
      </v-col>

      <v-col cols="12" md="7">
        <v-card class="pa-4">
          <v-card-title>Enroll existing students</v-card-title>
          <v-select label="Student" :items="unenrolledStudents" item-title="name" item-value="_id" v-model="enrollmentForm.student" />
          <v-select label="Subjects for this enrollment" :items="semesterSubjects" item-title="name" item-value="_id" v-model="enrollmentForm.subjects" multiple chips :disabled="!selectedSemesterId" />
          <v-text-field label="Enrollment date" type="date" v-model="enrollmentForm.enrolledAt" />
          <v-btn color="primary" block @click="enrollStudent" :disabled="!selectedSemesterId || !enrollmentForm.student">Enroll student in semester</v-btn>
          <v-data-table class="mt-5" :headers="headers" :items="semesterStudents">
            <template #item.subjects="{ item }">{{ (item.subjects || []).map((subject) => subject.name).join(', ') || '-' }}</template>
            <template #item.enrolledAt="{ item }">{{ formatDate(item.enrolledAt) }}</template>
            <template #item.status="{ item }"><v-chip :color="item.status === 'Enrolled' ? 'success' : 'warning'" size="small">{{ item.status }}</v-chip></template>
            <template #item.actions="{ item }"><v-btn icon title="Withdraw student" @click="withdrawStudent(item)"><v-icon>mdi-account-cancel</v-icon></v-btn></template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed, reactive, ref, onMounted, watch } from 'vue';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const semesters = ref([]); const subjects = ref([]); const professors = ref([]); const students = ref([]);
const semesterForm = reactive({ name: '', startDate: '', endDate: '' });
const subjectForm = reactive({ name: '', code: '', professor: null });
const enrollmentForm = reactive({ student: null, subjects: [], enrolledAt: new Date().toISOString().slice(0, 10) });
const selectedSemesterId = ref(null);
const headers = [{ title: 'Student', key: 'name' }, { title: 'Subjects', key: 'subjects' }, { title: 'Enrolled', key: 'enrolledAt' }, { title: 'Status', key: 'status' }, { title: 'Actions', key: 'actions', sortable: false }];
const semesterSubjects = computed(() => subjects.value.filter((subject) => subject.semester?._id === selectedSemesterId.value));
const semesterStudents = computed(() => students.value.filter((student) => student.semester?._id === selectedSemesterId.value));
const unenrolledStudents = computed(() => students.value.filter((student) => student.semester?._id !== selectedSemesterId.value || student.status === 'Withdrawn'));
const load = async () => { const responses = await Promise.all([api.get('/academic/semesters'), api.get('/academic/subjects'), api.get('/academic/professors'), api.get('/students')]); semesters.value = responses[0].data; subjects.value = responses[1].data; professors.value = responses[2].data; students.value = responses[3].data; if (!selectedSemesterId.value && semesters.value.length) selectedSemesterId.value = semesters.value[0]._id; };
const saveSemester = async () => { const response = await api.post('/academic/semesters', semesterForm); Object.assign(semesterForm, { name: '', startDate: '', endDate: '' }); selectedSemesterId.value = response.data._id; await load(); };
const addSubject = async () => { await api.post('/academic/subjects', { ...subjectForm, semester: selectedSemesterId.value }); Object.assign(subjectForm, { name: '', code: '', professor: null }); await load(); };
const removeSubject = async (id) => { if (confirm('Delete this subject?')) { await api.delete(`/academic/subjects/${id}`); await load(); } };
const enrollStudent = async () => { await api.post(`/students/${enrollmentForm.student}/enroll`, { semester: selectedSemesterId.value, subjects: enrollmentForm.subjects, enrolledAt: enrollmentForm.enrolledAt }); Object.assign(enrollmentForm, { student: null, subjects: [], enrolledAt: new Date().toISOString().slice(0, 10) }); await load(); };
const withdrawStudent = async (student) => { await api.put(`/students/${student._id}`, { status: 'Withdrawn' }); await load(); };
const formatDate = (date) => date ? new Date(date).toLocaleDateString() : '-';
watch(selectedSemesterId, () => { enrollmentForm.student = null; enrollmentForm.subjects = []; });
onMounted(load);
</script>
