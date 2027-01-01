import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";

export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const studentId = req.user.id;

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.status !== "upcoming") {
      return res.status(400).json({ message: "Event is not available for registration" });
    }

    const existing = await EventRegistration.findOne({
      event: eventId,
      student: studentId
    });

    if (existing) {
      return res.status(409).json({ message: "Already registered for this event" });
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: "upcoming",
        $expr: { $lt: [{ $ifNull: ["$registrations", 0] }, "$capacity"] }
      },
      { $inc: { registrations: 1 } },
      { returnDocument: "after" }
    );

    if (!updatedEvent) {
      return res.status(400).json({ message: "Event is fully booked" });
    }

    try {
      await EventRegistration.create({
        event: eventId,
        student: studentId
      });
    } catch (createError) {
      await Event.findOneAndUpdate(
        { _id: eventId, registrations: { $gt: 0 } },
        { $inc: { registrations: -1 } }
      );
      throw createError;
    }

    res.status(201).json({
      message: "Event registration successful"
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Already registered for this event" });
    }

    res.status(500).json({ message: error.message });
  }
};

export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await EventRegistration.find({
      student: req.user.id
    }).populate("event");

    res.status(200).json({ registrations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelRegistration = async (req, res) => {
  try {
    const registration = await EventRegistration.findOneAndDelete({
      event: req.params.eventId,
      student: req.user.id
    });

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    await Event.findOneAndUpdate(
      { _id: req.params.eventId, registrations: { $gt: 0 } },
      { $inc: { registrations: -1 } }
    );

    res.status(200).json({
      message: "Registration cancelled successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};