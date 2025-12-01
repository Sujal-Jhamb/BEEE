import express from "express";
import mongoose from "mongoose";
import { protect } from "../middleware/authMiddleware.js";
import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import Vote from "../models/Vote.js";

const router = express.Router();

// List all elections
router.get("/elections", protect, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const elections = await Election.find(filter).sort({ startTime: 1 });
    res.json(elections);
  } catch (err) {
    console.error("list elections error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get election details + candidates + whether user voted
router.get("/elections/:id", protect, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: "Election not found" });

    const candidates = await Candidate.find({ election: election._id });
    const existingVote = await Vote.findOne({
      election: election._id,
      voter: req.user._id
    });

    res.json({
      election,
      candidates,
      hasVoted: !!existingVote,
      votedCandidateId: existingVote ? existingVote.candidate : null
    });
  } catch (err) {
    console.error("get election error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Cast vote (one per election)
router.post("/elections/:id/vote", protect, async (req, res) => {
  try {
    if (req.user.role !== "voter") {
      return res.status(403).json({ message: "Only voters can vote" });
    }
    if (!req.user.isVerified) {
      return res.status(403).json({ message: "User not verified" });
    }

    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: "Election not found" });

    if (election.status !== "ongoing") {
      return res.status(400).json({ message: "Election is not active" });
    }

    const { candidateId } = req.body;
    const candidate = await Candidate.findOne({
      _id: candidateId,
      election: election._id
    });
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    const existingVote = await Vote.findOne({
      election: election._id,
      voter: req.user._id
    });
    if (existingVote) {
      return res.status(400).json({ message: "You have already voted in this election" });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      await Vote.create(
        [
          {
            voter: req.user._id,
            election: election._id,
            candidate: candidate._id
          }
        ],
        { session }
      );

      candidate.voteCount += 1;
      await candidate.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.json({ message: "Vote cast successfully" });
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  } catch (err) {
    console.error("vote error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get election results (after completion)
router.get("/elections/:id/results", protect, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: "Election not found" });

    if (election.status !== "completed") {
      return res.status(400).json({ message: "Results not available until election completes" });
    }

    const candidates = await Candidate.find({ election: election._id }).sort({
      voteCount: -1
    });

    res.json({ election, candidates });
  } catch (err) {
    console.error("results error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
