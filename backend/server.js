const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Connect to MongoDB ───────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✓ MongoDB connected"))
  .catch((err) => {
    console.error("✗ MongoDB connection error:", err.message);
    process.exit(1);
  });

// ─── Task Schema & Model ──────────────────────────────────────
const taskSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Task text is required"],
      trim: true,
      maxlength: [200, "Task cannot exceed 200 characters"],
    },
    done: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

const Task = mongoose.model("Task", taskSchema);

// ─── Routes ───────────────────────────────────────────────────

// GET /tasks → Fetch all tasks (newest first)
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// POST /add → Create a new task
app.post("/add", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Task text cannot be empty" });
    }

    const newTask = new Task({ text: text.trim() });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PATCH /tasks/:id → Toggle done status
app.patch("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });

    task.done = !task.done;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

// PUT /tasks/:id → Edit task text
app.put("/tasks/:id", async (req, res) => {
  try {
    const { text } = req.body;

    if(!text || text.trim() === "") {
      return res.status(400).json({error: "Task text cannot be empty"});
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { text: text.trim() },
      { new: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({error: "Failed to edit task"});
  }
}); 

// DELETE /tasks/:id → Delete a task
app.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });

    res.json({ message: "Task deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

// ─── Health check ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "Server is running", port: process.env.PORT || 5000 });
});

// ─── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✓ Server running on http://localhost:${PORT}`));
