/**
 * seed.js — Clears employees, tasks, reports, notifications.
 * Does NOT touch the 'admins' collection.
 * Usage: node seed.js
 */
const mongoose = require("mongoose");
const dotenv   = require("dotenv");
dotenv.config();

const Employee     = require("./models/Employee");
const Task         = require("./models/Task");
const Report       = require("./models/Report");
const Notification = require("./models/Notification");

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  await Employee.deleteMany();
  await Task.deleteMany();
  await Report.deleteMany();
  await Notification.deleteMany();

  await Notification.create({
    id:        "notif_welcome_" + Date.now(),
    employeeId: null,
    content:   "Welcome to Apex EMS! Use the Admin Panel to manage employees and assign tasks.",
    read:      false,
  });

  console.log("DB cleared (admins collection untouched).");
  console.log("Run: node createAdmin.js  — to create your admin account.");
  process.exit();
};

seed().catch((err) => { console.error(err); process.exit(1); });
