
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Assignment = require("../models/Assignment");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

const allowedTypes = [
  "Assignment",
  "Project",
  "Practical",
  "Presentation",
  "Exam",
  "Other",
];

const allowedStatuses = ["Pending", "Submitted"];
const allowedPriorities = ["High", "Medium", "Low"];

const allowedFields = [
  "title",
  "subject",
  "type",
  "dueDate",
  "status",
  "priority",
];

function validateTask(body, isCreate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid task information." };
  }

  const data = {};

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      return { error: "Invalid task field provided." };
    }
  }

  if (isCreate || body.title !== undefined) {
    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      body.title.trim().length > 120
    ) {
      return { error: "Title is required and must not exceed 120 characters." };
    }

    data.title = body.title.trim();
  }

  if (isCreate || body.subject !== undefined) {
    if (
      typeof body.subject !== "string" ||
      !body.subject.trim() ||
      body.subject.trim().length > 80
    ) {
      return { error: "Subject is required and must not exceed 80 characters." };
    }

    data.subject = body.subject.trim();
  }

  if (body.type !== undefined) {
    if (!allowedTypes.includes(body.type)) {
      return { error: "Please select a valid task type." };
    }

    data.type = body.type;
  } else if (isCreate) {
    data.type = "Assignment";
  }

  if (isCreate || body.dueDate !== undefined) {
    if (
      typeof body.dueDate !== "string" &&
      typeof body.dueDate !== "number" &&
      !(body.dueDate instanceof Date)
    ) {
      return { error: "Please provide a valid due date." };
    }

    const date = new Date(body.dueDate);

    if (Number.isNaN(date.getTime())) {
      return { error: "Please provide a valid due date." };
    }

    data.dueDate = date;
  }

  if (body.status !== undefined) {
    if (!allowedStatuses.includes(body.status)) {
      return { error: "Please select a valid task status." };
    }

    data.status = body.status;
  } else if (isCreate) {
    data.status = "Pending";
  }

  if (body.priority !== undefined) {
    if (!allowedPriorities.includes(body.priority)) {
      return { error: "Please select a valid priority." };
    }

    data.priority = body.priority;
  } else if (isCreate) {
    data.priority = "Medium";
  }

  if (!isCreate && Object.keys(data).length === 0) {
    return { error: "Please provide at least one field to update." };
  }

  return { data };
}

// GET: Fetch only logged-in user's tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await Assignment.find({
      user: req.userId,
    }).sort({ dueDate: 1 });

    return res.status(200).json(tasks);
  } catch (error) {
    console.error("GET Tasks Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch assignments.",
    });
  }
});

// POST: Add task to logged-in user's account
router.post("/", async (req, res) => {
  try {
    const { data, error } = validateTask(req.body, true);

    if (error) {
      return res.status(400).json({ message: error });
    }

    const newTask = await Assignment.create({
      ...data,
      user: req.userId,
    });

    return res.status(201).json(newTask);
  } catch (error) {
    console.error("Create Task Error:", error.message);

    return res.status(400).json({
      message: "Unable to create assignment. Please check the information.",
    });
  }
});

// PUT: Update only an owned task
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid assignment ID.",
      });
    }

    const { data, error } = validateTask(req.body);

    if (error) {
      return res.status(400).json({ message: error });
    }

    const updatedTask = await Assignment.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    return res.status(200).json(updatedTask);
  } catch (error) {
    console.error("Update Task Error:", error.message);

    return res.status(400).json({
      message: "Unable to update assignment. Please check the information.",
    });
  }
});

// DELETE: Delete only an owned task
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid assignment ID.",
      });
    }

    const deletedTask = await Assignment.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Task Error:", error.message);

    return res.status(500).json({
      message: "Unable to delete assignment.",
    });
  }
});

module.exports = router;