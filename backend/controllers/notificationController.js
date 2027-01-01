
import Notification from "../models/Notification.js";

// GET STUDENT NOTIFICATIONS
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      student: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: notifications.length,
      notifications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// MARK ONE AS READ
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
  {
    _id: req.params.id,
    student: req.user.id
  },
  { unread: false },
  { returnDocument: "after" }
);

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    res.status(200).json({
      message: "Notification marked as read",
      notification
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// MARK ALL AS READ
export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { student: req.user.id, unread: true },
      { unread: false }
    );

    res.status(200).json({
      message: "All notifications marked as read"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE ONE NOTIFICATION
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      student: req.user.id
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    res.status(200).json({
      message: "Notification deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CLEAR ALL NOTIFICATIONS
export const clearAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({
      student: req.user.id
    });

    res.status(200).json({
      message: "All notifications cleared"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
