const express = require("express");
const Student = require("../models/Student");
const Semester = require("../models/Semester");
const Subject = require("../models/Subject");
const Course = require("../models/Course");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  const students = await Student.find().populate("semester subjects courseId");
  res.json(students);
});

router.post("/", auth, async (req, res) => {
  const { name, email, courseId } = req.body;
  if (!name || !email || !courseId) return res.status(400).json({ message: "Name, email, and course are required" });

  const selectedCourse = await Course.findById(courseId);
  if (!selectedCourse) return res.status(400).json({ message: "Selected course does not exist" });

  const student = new Student({ name, email, course: selectedCourse.name, courseId });
  await student.save();
  res.json(student);
});

router.post("/:id/enroll", auth, async (req, res) => {
  const { semester, subjects = [], enrolledAt } = req.body;
  if (!semester) return res.status(400).json({ message: "Semester is required" });

  const [student, selectedSemester] = await Promise.all([
    Student.findById(req.params.id),
    Semester.findById(semester)
  ]);
  if (!student) return res.status(404).json({ message: "Student not found" });
  if (!selectedSemester) return res.status(400).json({ message: "Selected semester does not exist" });

  const subjectIds = [...new Set(subjects)];
  const matchingSubjects = await Subject.countDocuments({ _id: { $in: subjectIds }, semester });
  if (matchingSubjects !== subjectIds.length) return res.status(400).json({ message: "All subjects must belong to the selected semester" });

  student.semester = semester;
  student.subjects = subjectIds;
  student.enrolledAt = enrolledAt || Date.now();
  student.status = "Enrolled";
  await student.save();
  res.json(await student.populate("semester subjects courseId"));
});

router.put("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const updates = {};
  ["name", "email", "courseId", "status"].forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (updates.courseId) {
    const selectedCourse = await Course.findById(updates.courseId);
    if (!selectedCourse) return res.status(400).json({ message: "Selected course does not exist" });
    updates.course = selectedCourse.name;
  }

  const student = await Student.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  if (!student) return res.status(404).json({ message: "Student not found" });

  res.json(await student.populate("semester subjects courseId"));
});

router.delete("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const student = await Student.findByIdAndDelete(id);
  if (!student) return res.status(404).json({ message: "Student not found" });

  res.json({ message: "Student deleted" });
});

module.exports = router;
