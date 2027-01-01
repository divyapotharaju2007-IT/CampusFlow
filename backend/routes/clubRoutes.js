import express from "express";

import {
  getClubs,
  getClubById,
  createClub,
  updateClub,
  deleteClub,
  joinClub,
  leaveClub
} from "../controllers/clubController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getClubs);
router.get("/:id", protect, getClubById);

router.post("/", protect, adminOnly, createClub);
router.put("/:id", protect, adminOnly, updateClub);
router.delete("/:id", protect, adminOnly, deleteClub);

router.post("/:id/join", protect, joinClub);
router.delete("/:id/join", protect, leaveClub);

export default router;