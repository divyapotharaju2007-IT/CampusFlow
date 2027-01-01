
import Announcement from "../models/Announcement.js";
import Student from "../models/Student.js";
import Notification from "../models/Notification.js";

export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({
      $or: [
        { expiryDate: null },
        { expiryDate: { $gte: new Date() } }
      ]
    })
      .populate("postedBy", "fullName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: announcements.length,
      announcements
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, category, pinned, expiryDate } = req.body;

    const announcement = await Announcement.create({
      title,
      message,
      priority,
      category: category || "General",
      pinned: Boolean(pinned),
      expiryDate: expiryDate || null,
      postedBy: req.user.id
    });

    try {
      const students = await Student.find({
        role: "student"
      }).select("_id");

      if (students.length > 0) {
        const notifications = students.map(student => ({
          student: student._id,
          title: "New Campus Announcement",
          message: `${title}: ${message}`,
          category: "General",
          unread: true
        }));

        await Notification.insertMany(notifications);
      }
    } catch (notificationError) {
      console.error("Announcement notification error:", notificationError.message);
    }

    res.status(201).json({
      message: "Announcement created successfully",
      announcement
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, category, pinned, expiryDate } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (message !== undefined) updates.message = message;
    if (priority !== undefined) updates.priority = priority;
    if (category !== undefined) updates.category = category;
    if (pinned !== undefined) updates.pinned = Boolean(pinned);
    if (expiryDate !== undefined) updates.expiryDate = expiryDate || null;

    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: "after", runValidators: true }
    );

    if (!announcement) {
      return res.status(404).json({
        message: "Announcement not found"
      });
    }

    res.status(200).json({
      message: "Announcement updated successfully",
      announcement
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(
      req.params.id
    );

    if (!announcement) {
      return res.status(404).json({
        message: "Announcement not found"
      });
    }

    res.status(200).json({
      message: "Announcement deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
