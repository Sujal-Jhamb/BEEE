import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";

const router = express.Router();

// Create election
router.post("/elections", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, startTime, endTime } = req.body;
    const election = await Election.create({
      title,
      description,
      startTime,
      endTime,
      createdBy: req.user._id
    });
    res.json(election);
  } catch (err) {
    console.error("create election error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Add candidate to election
router.post("/elections/:electionId/candidates", protect, adminOnly, async (req, res) => {
  try {
    const { electionId } = req.params;
    const { name, party } = req.body;

    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found" });

    const candidate = await Candidate.create({
      name,
      party,
      election: election._id
    });

    res.json(candidate);
  } catch (err) {
    console.error("add candidate error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update election status
router.patch("/elections/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["upcoming", "ongoing", "completed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const election = await Election.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!election) return res.status(404).json({ message: "Election not found" });
    res.json(election);
  } catch (err) {
    console.error("update status error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
