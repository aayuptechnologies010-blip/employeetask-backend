const express = require("express");
const router = express.Router();
const { getTasks, createTask, updateTask, updateStatus, deleteTask } = require("../controllers/taskController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, getTasks);
router.post("/", protect, adminOnly, createTask);
router.put("/:id", protect, adminOnly, updateTask);
router.patch("/:id/status", protect, updateStatus);
router.delete("/:id", protect, adminOnly, deleteTask);

module.exports = router;
