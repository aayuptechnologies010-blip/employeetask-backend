const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  employeeId: { type: String, required: true },
  employeeName: { type: String },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  category: { type: String, default: "General" },
  deadline: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Task", taskSchema);
