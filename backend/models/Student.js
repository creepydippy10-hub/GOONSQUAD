const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  course: { type: String, required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  enrolledAt: { type: Date, default: Date.now },
  semester: { type: mongoose.Schema.Types.ObjectId, ref: "Semester" },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }],
  status: {
    type: String,
    enum: ["Enrolled", "Withdrawn"],
    default: "Enrolled"
  }
});

module.exports = mongoose.model("Student", studentSchema);
