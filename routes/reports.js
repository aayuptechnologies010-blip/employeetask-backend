const express = require("express");
const router = express.Router();
const { getReports, createReport, reviewReport } = require("../controllers/reportController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, getReports);
router.post("/", protect, createReport);
router.patch("/:id/review", protect, adminOnly, reviewReport);

module.exports = router;
