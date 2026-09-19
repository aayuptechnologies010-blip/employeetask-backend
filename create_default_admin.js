const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const Admin = require("./models/Admin");

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Clear existing admins
    await Admin.deleteMany();

    const name = "Admin User";
    const email = "admin@apex.com";
    const password = "password123";

    const admin = new Admin({
      name,
      email,
      password,
      role: "Admin",
      avatarColor: "from-indigo-500 to-purple-600",
      joinDate: new Date().toISOString().split("T")[0],
    });

    await admin.save();

    console.log("SUCCESS");
  } catch (err) {
    console.error("ERROR:", err);
  } finally {
    process.exit();
  }
};

run();
