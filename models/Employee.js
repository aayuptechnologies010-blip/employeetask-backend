const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const employeeSchema = new mongoose.Schema({
  id:          { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true, lowercase: true },
  password:    { type: String, required: true },
  role:        { type: String, default: "Employee" },
  designation: { type: String, default: "" },
  department:  { type: String, default: "" },
  bio:         { type: String, default: "" },
  rating:      { type: Number, default: 5.0, min: 1, max: 5 },
  avatarColor: { type: String, default: "from-blue-500 to-cyan-500" },
  avatarUrl:   { type: String, default: "" },
  joinDate:    { type: String, default: () => new Date().toISOString().split("T")[0] },
  isActive:    { type: Boolean, default: true },
  
  // Login Restrictions
  loginAllowedFrom:  { type: Date, default: null },
  loginAllowedUntil: { type: Date, default: null },
  firstLoginDeadline:{ type: Date, default: null },
  hasLoggedIn:       { type: Boolean, default: false },
}, { timestamps: true, collection: "employees" });

employeeSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

employeeSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model("Employee", employeeSchema);
