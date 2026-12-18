const express = require("express");
const router = express.Router();

const Assignment = require("../models/Assignment");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

// GET: Fetch only logged-in user's tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await Assignment.find({
      user: req.userId,
    }).sort({ dueDate: 1 });

    res.status(200).json(tasks);
  } catch (error) {
    console.error("GET Tasks Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

// POST: Add task to logged-in user's account
router.post("/", async (req, res) => {
  try {
    const {
      title,
      subject,
      type,
      dueDate,
      status,
      priority,
    } = req.body;

    const newTask = new Assignment({
      user: req.userId,
      title,
      subject,
      type,
      dueDate,
      status: status || "Pending",
      priority: priority || "Medium",
    });

    const savedTask = await newTask.save();

    res.status(201).json(savedTask);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// PUT: Update only an owned task
router.put("/:id", async (req, res) => {
  try {
    const {
      title,
      subject,
      type,
      dueDate,
      status,
      priority,
    } = req.body;

    const updatedTask = await Assignment.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        title,
        subject,
        type,
        dueDate,
        status,
        priority,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE: Delete only an owned task
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Assignment.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    res.status(200).json({
      message: "Task deleted successfully.",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;