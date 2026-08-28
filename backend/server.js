const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/students");
const academicRoutes = require("./routes/academic");

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentcrud";

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Student CRUD backend is running");
});

app.use("/auth", authRoutes);
app.use("/students", studentRoutes);
app.use("/academic", academicRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
