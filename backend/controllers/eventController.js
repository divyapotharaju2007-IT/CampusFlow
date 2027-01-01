
import Event from "../models/Event.js";
import Student from "../models/Student.js";
import Notification from "../models/Notification.js";

// GET ALL EVENTS
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.status(200).json({ events });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE EVENT
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json({ event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE EVENT AND NOTIFY STUDENTS
export const createEvent = async (req, res) => {
  try {
    const event = await Event.create(req.body);

    try {
      const students = await Student.find({
        role: "student"
      }).select("_id");

      if (students.length > 0) {
        const notifications = students.map(student => ({
          student: student._id,
          title: "New Event Added",
          message: `${event.title} has been added to the campus events. Check the Events page for details.`,
          category: "Events",
          unread: true
        }));

        await Notification.insertMany(notifications);
      }
    } catch (notificationError) {
      console.error(
        "Event notification error:",
        notificationError.message
      );
    }

    res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// UPDATE EVENT
export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after", runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json({
      message: "Event updated successfully",
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE EVENT
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json({
      message: "Event deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
