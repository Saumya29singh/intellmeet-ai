import express from "express";

import {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
  joinMeeting,
  createInstantMeeting,
  scheduleMeeting,
  aiAssistant,
} from "./meeting Controller.js";

import { generateAISummary } from "./summaryController.js";

import { protect } from "../server/middleware authMiddleware.js";

const router = express.Router();

// =============================
// Meeting Routes
// =============================

// Create Meeting
router.post("/create", protect, createMeeting);

// Create Instant Meeting
router.post("/create-instant", protect, createInstantMeeting);

// Schedule Meeting
router.post("/schedule", protect, scheduleMeeting);

// AI Assistant Question
router.post("/:meetingId/ai-assistant", protect, aiAssistant);

// Generate/Get AI Summary
router.post("/:meetingId/generate-summary", protect, generateAISummary);

// Get All Meetings
router.get("/", protect, getMeetings);

// Get Meeting By ID
router.get("/:id", protect, getMeetingById);

// Update Meeting
router.put("/:id", protect, updateMeeting);

// Delete Meeting
router.delete("/:id", protect, deleteMeeting);

// Join Meeting by Code
router.post("/join", protect, joinMeeting);

export default router;
