import express from "express";

import {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration
} from "../controllers/eventRegistrationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:eventId", protect, registerForEvent);
router.get("/my", protect, getMyRegistrations);
router.delete("/:eventId", protect, cancelRegistration);

export default router;