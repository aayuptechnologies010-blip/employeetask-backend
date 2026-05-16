/**
 * createAdmin.js — Creates an Admin account in the 'admins' collection.
 * Usage: node createAdmin.js
 */
const mongoose = require("mongoose");
const readline = require("readline");
const dotenv   = require("dotenv");
dotenv.config();

const Admin = require("./models/Admin");

const rl  = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, res));

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("\n========================================");
  console.log("   Apex EMS — Create Admin Account");
  console.log("   Collection: admins (separate from employees)");
  console.log("========================================\n");

  const existing = await Admin.findOne();
  if (existing) {
    console.log(`Admin already exists: ${existing.name} (${existing.email})`);
    const overwrite = await ask("Overwrite? (yes/no): ");
    if (overwrite.trim().toLowerCase() !== "yes") {
      console.log("Cancelled."); rl.close(); process.exit();
    }
    await Admin.deleteMany();
  }

  const name     = (await ask("Admin Name     : ")).trim();
  const email    = (await ask("Admin Email    : ")).trim().toLowerCase();
  const password = (await ask("Admin Password : ")).trim();

  if (!name || !email || !password) {
    console.log("All fields are required."); rl.close(); process.exit(1);
  }
  if (password.length < 6) {
    console.log("Password must be at least 6 characters."); rl.close(); process.exit(1);
  }

  // Use new + save() so pre('save') hook handles hashing — don't pre-hash
  const admin = new Admin({
    name,
    email,
    password,
    role:        "Admin",
    avatarColor: "from-indigo-500 to-purple-600",
    joinDate:    new Date().toISOString().split("T")[0],
  });
  await admin.save();

  console.log("\n Admin account created successfully!");
  console.log(`   Collection : admins`);
  console.log(`   Name       : ${name}`);
  console.log(`   Email      : ${email}`);
  console.log(`   Login with : email address\n`);
  rl.close();
  process.exit();
};

run().catch((err) => { console.error(err); rl.close(); process.exit(1); });
