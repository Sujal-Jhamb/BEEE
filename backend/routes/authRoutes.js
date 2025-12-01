import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { sendOtp } from "../utils/sendOtp.js";

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });
};

// Step 1: register-init (generate & send OTP to phone)
router.post("/register-init", async (req, res) => {
  try {
    const { name, email, password, phone, aadhaar, voterId } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: "Name, email, password and phone are required" });
    }

    // Aadhaar OR Voter ID required
    if (!aadhaar && !voterId) {
      return res.status(400).json({
        message: "You must provide either Aadhaar number OR Voter ID"
      });
    }

    const existing = await User.findOne({ email });
    if (existing && existing.isVerified) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    let user = existing;
    if (!user) {
      user = new User({ name, email, password, phone, aadhaar, voterId, role: "voter" });
    } else {
      user.name = name;
      user.password = password; // will be hashed by pre-save
      user.phone = phone;
      user.aadhaar = aadhaar;
      user.voterId = voterId;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES || "5", 10);
    const expiry = new Date(Date.now() + expiryMinutes * 60 * 1000);

    user.otpCode = otp;
    user.otpExpiresAt = expiry;
    user.isVerified = false;

    await user.save();

    await sendOtp(phone, otp);

    return res.json({ message: "OTP sent to your mobile number" });
  } catch (err) {
    console.error("register-init error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Step 2: verify OTP
router.post("/register-verify", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (!user.otpCode || !user.otpExpiresAt) {
      return res.status(400).json({ message: "OTP not generated. Please register again." });
    }

    if (user.otpCode !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired. Please register again." });
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpiresAt = undefined;

    await user.save();

    const token = generateToken(user._id, user.role);

    return res.json({
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error("register-verify error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    if (!user.isVerified) {
      return res.status(403).json({ message: "Account not verified via OTP" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = generateToken(user._id, user.role);

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
