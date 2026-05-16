const jwt      = require("jsonwebtoken");
const Admin    = require("../models/Admin");
const Employee = require("../models/Employee");

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer "))
    return res.status(401).json({ message: "Not authorized" });

  try {
    const token   = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === "Admin") {
      req.user     = await Admin.findById(decoded.id).select("-password");
      req.userRole = "Admin";
    } else {
      req.user     = await Employee.findOne({ id: decoded.id }).select("-password");
      req.userRole = "Employee";
    }

    if (!req.user) return res.status(401).json({ message: "User not found" });
    
    // Check if user is active (For employees only)
    if (req.userRole === "Employee" && req.user.isActive === false) {
      return res.status(403).json({ message: "DEACTIVATED_ACCOUNT" });
    }

    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

const adminOnly = (req, res, next) => {
  if (req.userRole !== "Admin")
    return res.status(403).json({ message: "Admin access required" });
  next();
};

module.exports = { protect, adminOnly };
