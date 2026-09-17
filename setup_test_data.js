const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const Admin = require("./models/Admin");
const Employee = require("./models/Employee");
const Task = require("./models/Task");
const Report = require("./models/Report");
const Notification = require("./models/Notification");

const seedTestData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    await Admin.deleteMany({});
    await Employee.deleteMany({});
    await Task.deleteMany({});
    await Report.deleteMany({});
    await Notification.deleteMany({});

    const admin = new Admin({
      name: "Test Admin",
      email: "admin@apex.com",
      password: "admin123",
      role: "Admin"
    });
    await admin.save();

    const emp = new Employee({
      id: "emp_123456",
      name: "Test Employee",
      email: "emp@apex.com",
      password: "emp123",
      designation: "Developer",
      department: "IT"
    });
    await emp.save();

    console.log("Test data seeded successfully");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedTestData();
