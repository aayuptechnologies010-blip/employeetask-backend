const Employee     = require("../models/Employee");
const Notification = require("../models/Notification");

const COLORS = [
  "from-blue-500 to-cyan-500",    "from-pink-500 to-rose-500",
  "from-emerald-500 to-teal-500", "from-amber-500 to-orange-500",
  "from-purple-500 to-indigo-500","from-red-500 to-pink-500",
];

// GET /api/employees
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().select("-password");
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/employees  (admin only)
const createEmployee = async (req, res) => {
  const { name, email, password, designation, department, loginAllowedFrom, loginAllowedUntil, firstLoginDeadline } = req.body;
  if (!name || !email || !password || !designation)
    return res.status(400).json({ message: "Name, email, password and designation are required" });

  try {
    const exists = await Employee.findOne({ email: email.toLowerCase() });
    const adminExists = await require("../models/Admin").findOne({ email: email.toLowerCase() });
    if (exists || adminExists) return res.status(400).json({ message: "Email already exists" });

    const id  = "emp_" + Date.now().toString().slice(-6);
    const emp = await Employee.create({
      id, name, email, password, designation,
      department:  department || "",
      role:        "Employee",
      avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
      joinDate:    new Date().toISOString().split("T")[0],
      
      // Restraints
      loginAllowedFrom:  loginAllowedFrom  ? new Date(loginAllowedFrom)  : null,
      loginAllowedUntil: loginAllowedUntil ? new Date(loginAllowedUntil) : null,
      firstLoginDeadline:firstLoginDeadline? new Date(firstLoginDeadline): null,
    });

    await Notification.create({
      id:      "notif_" + Date.now(),
      content: `New member onboarded: ${name} (${designation})`,
    });

    const { password: _, ...safeEmp } = emp.toObject();
    res.status(201).json(safeEmp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/employees/:id  (admin only)
const deleteEmployee = async (req, res) => {
  try {
    const emp = await Employee.findOne({ id: req.params.id });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    await Employee.deleteOne({ id: req.params.id });
    await require("../models/Task").deleteMany({ employeeId: req.params.id });
    await require("../models/Report").deleteMany({ employeeId: req.params.id });
    res.json({ message: "Employee removed along with tasks and reports" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/employees/:id
const getEmployeeById = async (req, res) => {
  try {
    const emp = await Employee.findOne({ id: req.params.id }).select("-password");
    if (!emp) return res.status(404).json({ message: "Employee not found" });
    res.json(emp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/employees/:id/status (admin only)
const updateEmployeeStatus = async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== "boolean") {
    return res.status(400).json({ message: "isActive must be a boolean value" });
  }

  try {
    const emp = await Employee.findOneAndUpdate(
      { id: req.params.id },
      { isActive },
      { new: true }
    ).select("-password");
    if (!emp) return res.status(404).json({ message: "Employee not found" });
    
    await Notification.create({
      id: "notif_" + Date.now(),
      content: `Employee ${emp.name} has been ${isActive ? 'activated' : 'deactivated'}.`,
    });

    res.json(emp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/employees/:id/rating  (admin only)
const updateRating = async (req, res) => {
  const { rating } = req.body;
  const parsed = parseFloat(rating);
  if (isNaN(parsed) || parsed < 1 || parsed > 5)
    return res.status(400).json({ message: "Rating must be between 1 and 5" });

  try {
    const emp = await Employee.findOneAndUpdate(
      { id: req.params.id },
      { rating: parsed },
      { new: true }
    ).select("-password");
    if (!emp) return res.status(404).json({ message: "Employee not found" });
    res.json(emp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/employees/:id (admin only)
const updateEmployee = async (req, res) => {
  const { name, email, password, designation, department, loginAllowedFrom, loginAllowedUntil, firstLoginDeadline } = req.body;

  try {
    const emp = await Employee.findOne({ id: req.params.id });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    // Check duplicate email
    if (email && email.toLowerCase() !== emp.email.toLowerCase()) {
      const emailQuery = email.toLowerCase();
      const exists = await Employee.findOne({ email: emailQuery });
      const adminExists = await require("../models/Admin").findOne({ email: emailQuery });
      if (exists || adminExists) return res.status(400).json({ message: "Email already taken" });
      emp.email = emailQuery;
    }

    if (name) emp.name = name;
    if (designation !== undefined) emp.designation = designation;
    if (department !== undefined) emp.department = department;
    
    // Handle date overrides
    emp.loginAllowedFrom   = loginAllowedFrom === "" ? null : (loginAllowedFrom ? new Date(loginAllowedFrom) : emp.loginAllowedFrom);
    emp.loginAllowedUntil  = loginAllowedUntil === "" ? null : (loginAllowedUntil ? new Date(loginAllowedUntil) : emp.loginAllowedUntil);
    emp.firstLoginDeadline = firstLoginDeadline === "" ? null : (firstLoginDeadline ? new Date(firstLoginDeadline) : emp.firstLoginDeadline);

    // If password is explicitly provided, update it (trigger hash hook)
    if (password && password.trim() !== "") {
      emp.password = password; 
    }

    await emp.save();
    
    const { password: _, ...safeEmp } = emp.toObject();
    res.json(safeEmp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getEmployees, createEmployee, deleteEmployee, updateRating, getEmployeeById, updateEmployeeStatus, updateEmployee };
