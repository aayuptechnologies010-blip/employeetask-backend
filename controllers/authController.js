const jwt      = require("jsonwebtoken");
const Admin    = require("../models/Admin");
const Employee = require("../models/Employee");

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// POST /api/auth/login
const login = async (req, res) => {
  const { userId, password } = req.body;
  if (!userId || !password)
    return res.status(400).json({ message: "ID/Email and password are required" });

  const query = userId.trim().toLowerCase();

  try {
    // 1. Check admins collection first
    let user = await Admin.findOne({ email: query });
    let isAdmin = true;

    // 2. If not found in admins, check employees collection
    if (!user) {
      user = await Employee.findOne({
        $or: [{ id: query }, { email: query }]
      });
      isAdmin = false;
    }

    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid credentials" });

    // 3. Check constraints (For employees)
    if (!isAdmin) {
      const now = new Date();

      // A. Auto-deactivation: Check if first-login deadline missed
      if (!user.hasLoggedIn && user.firstLoginDeadline && now > user.firstLoginDeadline) {
        user.isActive = false;
        await user.save();
      }

      if (!user.isActive) {
        return res.status(403).json({ message: "Your account is deactivated. Please contact the administrator." });
      }

      // B. Check time restrictions
      if (user.loginAllowedFrom && now < user.loginAllowedFrom) {
        return res.status(403).json({ message: `Login allowed starting from ${new Date(user.loginAllowedFrom).toLocaleString()}` });
      }
      if (user.loginAllowedUntil && now > user.loginAllowedUntil) {
        return res.status(403).json({ message: "Login authorization duration expired." });
      }

      // C. If first success, mark hasLoggedIn = true
      if (!user.hasLoggedIn) {
        user.hasLoggedIn = true;
        await user.save();
      }
    }

    const userObj = user.toObject();
    const { password: _, ...safeUser } = userObj;

    // Ensure role is set correctly
    safeUser.role = isAdmin ? "Admin" : "Employee";

    res.json({
      token: generateToken(isAdmin ? userObj._id.toString() : userObj.id, safeUser.role),
      user:  safeUser,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  const { password: _, ...safeUser } = req.user.toObject();
  safeUser.role = req.userRole;
  res.json(safeUser);
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  const { name, email, password, bio, avatarUrl } = req.body;
  const updateData = {};

  if (name) updateData.name = name;
  if (bio !== undefined) updateData.bio = bio;
  if (avatarUrl) updateData.avatarUrl = avatarUrl;
  if (password) {
    updateData.password = password; 
  }

  try {
    const Model = req.userRole === "Admin" ? Admin : Employee;
    const user = await Model.findById(req.user._id);
    
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email && email.toLowerCase() !== user.email) {
      const emailQuery = email.toLowerCase();
      const existingAdmin = await Admin.findOne({ email: emailQuery });
      const existingEmployee = await Employee.findOne({ email: emailQuery });
      if (existingAdmin || existingEmployee) {
        return res.status(400).json({ message: "Email already in use" });
      }
      user.email = emailQuery;
    }

    // Update fields
    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatarUrl) user.avatarUrl = avatarUrl;
    if (password) user.password = password; // Will be hashed by pre-save hook

    await user.save();

    const userObj = user.toObject();
    const { password: _, ...safeUser } = userObj;
    safeUser.role = req.userRole;

    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { login, getMe, updateProfile };
