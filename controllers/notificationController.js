const Notification = require("../models/Notification");

// GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const filter = req.userRole === "Admin"
      ? {}
      : { $or: [{ employeeId: null }, { employeeId: req.user.id }] };

    const notifications = await Notification.find(filter).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/notifications/mark-all-read
const markAllRead = async (req, res) => {
  try {
    const filter = req.userRole === "Admin"
      ? {}
      : { $or: [{ employeeId: null }, { employeeId: req.user.id }] };

    await Notification.updateMany(filter, { read: true });
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getNotifications, markAllRead };
