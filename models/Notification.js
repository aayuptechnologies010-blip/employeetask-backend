const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  employeeId: { type: String, default: null },
  content: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);
