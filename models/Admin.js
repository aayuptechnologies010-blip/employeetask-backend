const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const adminSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true, lowercase: true },
  password:    { type: String, required: true },
  role:        { type: String, default: "Admin" },
  bio:         { type: String, default: "" },
  avatarColor: { type: String, default: "from-indigo-500 to-purple-600" },
  avatarUrl:   { type: String, default: "" },
  joinDate:    { type: String, default: () => new Date().toISOString().split("T")[0] },
}, { timestamps: true, collection: "admins" });

adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

adminSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model("Admin", adminSchema);
