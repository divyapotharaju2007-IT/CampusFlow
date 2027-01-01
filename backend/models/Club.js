
import mongoose from "mongoose";

const clubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ["Technical", "Creative", "Sports", "Cultural"],
      required: true
    },
    coordinator: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    active: {
      type: Boolean,
      default: true
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student"
      }
    ]
  },
  { timestamps: true }
);

const Club = mongoose.model("Club", clubSchema);

export default Club;
