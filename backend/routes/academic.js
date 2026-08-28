const express = require("express");
const auth = require("../middleware/auth");
const Semester = require("../models/Semester");
const Professor = require("../models/Professor");
const Subject = require("../models/Subject");
const Course = require("../models/Course");

const router = express.Router();
router.use(auth);

router.get("/courses", async (req, res) => {
  res.json(await Course.find().sort({ code: 1 }));
});

router.post("/courses", async (req, res) => {
  const { name, code, department } = req.body;
  if (!name || !code || !department) return res.status(400).json({ message: "Course name, code, and department are required" });
  res.status(201).json(await Course.create({ name, code, department }));
});

router.put("/courses/:id", async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
});

router.delete("/courses/:id", async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json({ message: "Course deleted" });
});

router.get("/semesters", async (req, res) => {
  res.json(await Semester.find().sort({ startDate: -1 }));
});

router.post("/semesters", async (req, res) => {
  const { name, startDate, endDate } = req.body;
  if (!name || !startDate || !endDate) return res.status(400).json({ message: "Semester name and dates are required" });
  res.status(201).json(await Semester.create({ name, startDate, endDate }));
});

router.put("/semesters/:id", async (req, res) => {
  const semester = await Semester.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!semester) return res.status(404).json({ message: "Semester not found" });
  res.json(semester);
});

router.delete("/semesters/:id", async (req, res) => {
  const semester = await Semester.findByIdAndDelete(req.params.id);
  if (!semester) return res.status(404).json({ message: "Semester not found" });
  res.json({ message: "Semester deleted" });
});

router.get("/professors", async (req, res) => {
  res.json(await Professor.find().sort({ name: 1 }));
});

router.post("/professors", async (req, res) => {
  const { name, email, department } = req.body;
  if (!name || !email || !department) return res.status(400).json({ message: "Professor name, email, and department are required" });
  res.status(201).json(await Professor.create({ name, email, department }));
});

router.put("/professors/:id", async (req, res) => {
  const professor = await Professor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!professor) return res.status(404).json({ message: "Professor not found" });
  res.json(professor);
});

router.delete("/professors/:id", async (req, res) => {
  const professor = await Professor.findByIdAndDelete(req.params.id);
  if (!professor) return res.status(404).json({ message: "Professor not found" });
  res.json({ message: "Professor deleted" });
});

router.get("/subjects", async (req, res) => {
  res.json(await Subject.find().populate("semester professor").sort({ code: 1 }));
});

router.post("/subjects", async (req, res) => {
  const { name, code, semester, professor } = req.body;
  if (!name || !code || !semester || !professor) return res.status(400).json({ message: "Subject, code, semester, and professor are required" });
  res.status(201).json(await Subject.create({ name, code, semester, professor }));
});

router.put("/subjects/:id", async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("semester professor");
  if (!subject) return res.status(404).json({ message: "Subject not found" });
  res.json(subject);
});

router.delete("/subjects/:id", async (req, res) => {
  const subject = await Subject.findByIdAndDelete(req.params.id);
  if (!subject) return res.status(404).json({ message: "Subject not found" });
  res.json({ message: "Subject deleted" });
});

module.exports = router;
