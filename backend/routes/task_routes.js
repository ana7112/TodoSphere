const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/authmiddleware");

const router = express.Router();

/**
 * Get all tasks for logged-in user
 * Only show pending (not completed) tasks
 */
router.get("/tasks", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id, status: "pending" });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Add a new task
 */
router.post("/add", auth, async (req, res) => {
  try {
    const { title, description, dueDate, priority } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const newTask = new Task({
      user: req.user.id,
      title,
      description,
      dueDate,
      priority,
      status: "pending", // always pending when created
    });

    await newTask.save();
    res.status(201).json({ message: "Task added successfully", task: newTask });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Update (edit) a task
 * Completed tasks cannot be edited
 */
router.put("/edit/:id", auth, async (req, res) => {
  try {
    const { title, description, dueDate, priority, status } = req.body;

    // Prevent editing if task is completed
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ error: "Task not found" });
    if (task.status === "completed") {
      return res.status(400).json({ error: "Completed tasks cannot be edited" });
    }

    task.title = title || task.title;
    task.description = description || task.description;
    task.dueDate = dueDate || task.dueDate;
    task.priority = priority || task.priority;
    if (status) task.status = status;

    await task.save();

    res.json({ message: "Task updated successfully", task });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Update task status
 * Completed tasks will be hidden from dashboard but counted
 */
router.patch("/status/:id", auth, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status },
      { new: true }
    );

    if (!task) return res.status(404).json({ error: "Task not found" });

    res.json({ message: "Task status updated", task });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Delete a task
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ error: "Task not found" });

    res.json({ message: "Task deleted successfully", tasks: await Task.find({ user: req.user.id }) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Count pending vs completed tasks
 */
router.get("/count", auth, async (req, res) => {
  try {
    const pending = await Task.countDocuments({ user: req.user.id, status: "pending" });
    const completed = await Task.countDocuments({ user: req.user.id, status: "completed" });

    res.json({ pending, completed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
