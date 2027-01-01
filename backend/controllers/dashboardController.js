
import Student from "../models/Student.js";
import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import Club from "../models/Club.js";
import Announcement from "../models/Announcement.js";

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalEvents,
      upcomingEvents,
      totalRegistrations,
      activeClubs,
      totalAnnouncements,
      recentEvents,
      recentAnnouncements
    ] = await Promise.all([
      Student.countDocuments({ role: "student" }),
      Event.countDocuments(),
      Event.countDocuments({ status: "upcoming" }),
      EventRegistration.countDocuments(),
      Club.countDocuments({ active: true }),
      Announcement.countDocuments(),
      Event.find().sort({ createdAt: -1 }).limit(5),
      Announcement.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("postedBy", "fullName")
    ]);

    res.status(200).json({
      totalStudents,
      totalEvents,
      upcomingEvents,
      totalRegistrations,
      activeClubs,
      totalAnnouncements,
      recentEvents,
      recentAnnouncements
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
