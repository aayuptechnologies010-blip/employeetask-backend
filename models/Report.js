const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  employeeId: { type: String, required: true },
  employeeName: { type: String },
  taskId: { type: String, required: true },
  taskName: { type: String },
  hours: { type: Number, required: true, min: 1, max: 12 },
  date: { type: String, required: true },
  summary: { type: String, required: true },
  status: { type: String, enum: ["Under Review", "Reviewed", "Approved"], default: "Under Review" },
  adminComment: { type: String, default: "" },
}, { timestamps: true });

// Prevent duplicate report for same task on same day
reportSchema.index({ employeeId: 1, taskId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Report", reportSchema);
