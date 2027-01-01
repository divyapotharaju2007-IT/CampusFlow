import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true
    },
    priority: {
      type: String,
      enum: ["normal", "important", "urgent"],
      default: "normal"
    },
    category: {
      type: String,
      enum: ["Academic", "Events", "General", "Administrative"],
      default: "General"
    },
    pinned: {
      type: Boolean,
      default: false
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    expiryDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const Announcement = mongoose.model(
  "Announcement",
  announcementSchema
);

export default Announcement;
