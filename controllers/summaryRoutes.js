import express from "express";

import {
    saveSummary,
    getSummary,
    updateSummary,
    deleteSummary,
    generateAISummary
} from "./summaryController.js";

import { protect } from "../server/middleware authMiddleware.js";

const router = express.Router();

// ========================================
// AI Summary Routes
// ========================================

// Save Meeting Summary
router.post("/save", protect, saveSummary);

// Generate AI Summary
router.post("/generate", protect, generateAISummary);

// Get Summary by Meeting ID
router.get("/:meetingId", protect, getSummary);

// Update Summary
router.put("/:id", protect, updateSummary);

// Delete Summary
router.delete("/:id", protect, deleteSummary);

export default router;
