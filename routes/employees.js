const express = require("express");
const router = express.Router();
const { getEmployees, createEmployee, deleteEmployee, updateRating, getEmployeeById, updateEmployeeStatus, updateEmployee } = require("../controllers/employeeController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, getEmployees);
router.post("/", protect, adminOnly, createEmployee);
router.get("/:id", protect, adminOnly, getEmployeeById);
router.delete("/:id", protect, adminOnly, deleteEmployee);
router.patch("/:id/rating", protect, adminOnly, updateRating);
router.patch("/:id/status", protect, adminOnly, updateEmployeeStatus);
router.put("/:id", protect, adminOnly, updateEmployee);

module.exports = router;
