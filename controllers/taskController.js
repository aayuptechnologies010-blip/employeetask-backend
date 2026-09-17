const Task = require("../models/Task");
const Report = require("../models/Report");
const Notification = require("../models/Notification");
const Employee = require("../models/Employee");

// GET /api/tasks  (admin: all, employee: own)
const getTasks = async (req, res) => {
  try {
    const filter = req.userRole === "Admin" ? {} : { employeeId: req.user.id };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/tasks  (admin only)
const createTask = async (req, res) => {
  const { name, description, employeeId, priority, deadline, category } = req.body;
  if (!name || !employeeId || !deadline)
    return res.status(400).json({ message: "Name, employeeId and deadline are required" });

  try {
    const emp = await Employee.findOne({ id: employeeId });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    const task = await Task.create({
      id: "task_" + Date.now(),
      name, description: description || "",
      employeeId, employeeName: emp.name,
      priority: priority || "Medium",
      deadline, category: category || "General",
      status: "Pending",
    });

    await Notification.create({
      id: "notif_" + Date.now(),
      employeeId,
      content: `New task assigned: "${name}". Deadline: ${deadline}`,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/tasks/:id  (admin only)
const updateTask = async (req, res) => {
  try {
    const { name, description, priority, deadline, category, employeeId } = req.body;
    let emp = null;
    if (employeeId !== undefined) {
      emp = await Employee.findOne({ id: employeeId });
      if (!emp) return res.status(404).json({ message: "Employee not found" });
    }

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (description !== undefined) updateFields.description = description;
    if (priority !== undefined) updateFields.priority = priority;
    if (deadline !== undefined) updateFields.deadline = deadline;
    if (category !== undefined) updateFields.category = category;
    if (employeeId !== undefined) {
      updateFields.employeeId = employeeId;
      updateFields.employeeName = emp.name;
    }

    const task = await Task.findOneAndUpdate(
      { id: req.params.id },
      updateFields,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/tasks/:id/status  (employee updates own task)
const updateStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ["Pending", "In Progress", "Completed"];
  if (!allowed.includes(status))
    return res.status(400).json({ message: "Invalid status" });

  try {
    const task = await Task.findOne({ id: req.params.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (req.userRole !== "Admin" && task.employeeId !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    task.status = status;
    await task.save();

    if (status === "Completed") {
      await Notification.create({
        id: "notif_" + Date.now(),
        content: `${req.user.name} completed: "${task.name}"`,
      });
    }
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/tasks/:id  (admin only)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({ id: req.params.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    await Task.deleteOne({ id: req.params.id });
    await Report.deleteMany({ taskId: req.params.id });
    res.json({ message: "Task and related reports deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getTasks, createTask, updateTask, updateStatus, deleteTask };
