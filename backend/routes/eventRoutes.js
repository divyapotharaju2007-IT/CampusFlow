
import express from "express";

import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} from "../controllers/eventController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// View all events
router.get("/", protect, getEvents);

// View one event
router.get("/:id", protect, getEventById);

// Create event (Admin only)
router.post("/", protect, adminOnly, createEvent);

// Update event (Admin only)
router.put("/:id", protect, adminOnly, updateEvent);

// Delete event (Admin only)
router.delete("/:id", protect, adminOnly, deleteEvent);

export default router;
