const Report = require("../models/Report");
const Notification = require("../models/Notification");

// GET /api/reports  (admin: all, employee: own)
const getReports = async (req, res) => {
  try {
    const filter = req.userRole === "Admin" ? {} : { employeeId: req.user.id };
    const reports = await Report.find(filter).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/reports  (employee)
const createReport = async (req, res) => {
  const { taskId, taskName, hours, summary } = req.body;
  if (!taskId || !summary)
    return res.status(400).json({ message: "taskId and summary are required" });
  if (!summary.trim() || summary.trim().length < 20)
    return res.status(400).json({ message: "Summary must be at least 20 characters" });
  const parsedHours = Number(hours);
  if (hours !== undefined && (isNaN(parsedHours) || parsedHours < 1 || parsedHours > 12))
    return res.status(400).json({ message: "Hours must be between 1 and 12" });

  const today = new Date().toISOString().split("T")[0];

  try {
    const duplicate = await Report.findOne({ employeeId: req.user.id, taskId, date: today });
    if (duplicate)
      return res.status(400).json({ message: "Report for this task already submitted today" });

    const report = await Report.create({
      id: "report_" + Date.now(),
      employeeId: req.user.id,
      employeeName: req.user.name,
      taskId, taskName: taskName || "Work",
      hours: hours || 1,
      date: today,
      summary,
      status: "Under Review",
    });

    await Notification.create({
      id: "notif_" + Date.now(),
      content: `${req.user.name} submitted a daily log for "${taskName}"`,
    });

    res.status(201).json(report);
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: "Report for this task already submitted today" });
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/reports/:id/review  (admin only)
const reviewReport = async (req, res) => {
  const { status, adminComment } = req.body;
  const allowed = ["Under Review", "Reviewed", "Approved"];
  if (!allowed.includes(status))
    return res.status(400).json({ message: "Invalid status" });

  try {
    const report = await Report.findOneAndUpdate(
      { id: req.params.id },
      { status, adminComment: adminComment || "" },
      { new: true }
    );
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (status === "Approved") {
      await Notification.create({
        id: "notif_" + Date.now(),
        employeeId: report.employeeId,
        content: `Your report for "${report.taskName}" was approved!`,
      });
    }
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getReports, createReport, reviewReport };
