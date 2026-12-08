
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("Student Management System API is running!");
});

app.post("/check-body", (req, res) => {
    console.log("Received body:", req.body);
    res.json({ body: req.body });
});

app.get("/test-error", (req, res, next) => {
    const error = new Error("something went wrong!");
    next(error);
});

// Initial students
const students = [
    {
        id: 1,
        name: "sruthi",
        course: "b.tech"
    },
    {
        id: 2,
        name: "punna",
        course: "b.tech"
    },
    {
        id: 3,
        name: "vish",
        course: "m.tech"
    }
];

// GET all students
app.get("/students", (req, res) => {
    res.status(200).json(students);
});

// GET student by ID
app.get("/students/:id", (req, res) => {
    const student = students.find(
        (s) => s.id === Number(req.params.id)
    );

    if (!student) {
        return res.status(404).json({
            message: "student not found"
        });
    }

    res.json(student);
});

// POST - Add student
app.post("/students", (req, res) => {
    const newStudent = req.body;

    if (!newStudent.id || !newStudent.name || !newStudent.course) {
        return res.status(400).json({
            message: "please provide ID, name and course"
        });
    }

    if (
        !Number.isInteger(Number(newStudent.id)) ||
        Number(newStudent.id) <= 0
    ) {
        return res.status(400).json({
            message: "ID must be a positive number"
        });
    }

    if (typeof newStudent.name !== "string" ||
        newStudent.name.trim().length < 3) {
        return res.status(400).json({
            message: "name must contain at least 3 characters"
        });
    }

    if (!/^[a-zA-Z]+$/.test(newStudent.name.trim())) {
        return res.status(400).json({
            message: "name must contain only letters"
        });
    }

    if (!["b.tech", "mtech", "m.tech"].includes(newStudent.course.toLowerCase())) {
        return res.status(400).json({
            message: "course must be b.tech or m.tech"
        });
    }

    const existingStudent = students.find(
        (s) => s.id === Number(newStudent.id)
    );

    if (existingStudent) {
        return res.status(409).json({
            message: "student ID already exists"
        });
    }

    const duplicateName = students.find(
        (s) => s.name.trim().toLowerCase() === newStudent.name.trim().toLowerCase()
    );

    if (duplicateName) {
        return res.status(409).json({
            message: "student name already exists"
        });
    }

    const studentToAdd = {
        id: Number(newStudent.id),
        name: newStudent.name.trim(),
        course: newStudent.course
    };

    students.push(studentToAdd);

    res.status(201).json({
        message: "student added successfully",
        student: studentToAdd
    });
});

// PUT - Update student
app.put("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find((s) => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "student not found"
        });
    }

    if (
        typeof req.body.name !== "string" ||
        !req.body.name.trim() ||
        !req.body.course
    ) {
        return res.status(400).json({
            message: "name and course are required"
        });
    }

    if (req.body.name.trim().length < 3) {
        return res.status(400).json({
            message: "name must contain at least 3 characters"
        });
    }

    if (!/^[a-zA-Z]+$/.test(req.body.name.trim())) {
        return res.status(400).json({
            message: "name must contain only letters"
        });
    }

    if (!["b.tech", "mtech", "m.tech"].includes(req.body.course.toLowerCase())) {
        return res.status(400).json({
            message: "course must be b.tech or m.tech"
        });
    }

    student.name = req.body.name.trim();
    student.course = req.body.course;

    res.json({
        message: "student updated successfully",
        student: student
    });
});

// DELETE - Remove student
app.delete("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "ID must be a positive number"
        });
    }

    const index = students.findIndex((s) => s.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "student not found"
        });
    }

    const deletedStudent = students.splice(index, 1);

    res.status(200).json({
        message: "student deleted successfully",
        student: deletedStudent[0]
    });
});

// Error handling
app.use((err, req, res, next) => {
    res.status(500).json({
        message: err.message
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
});
