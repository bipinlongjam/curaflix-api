const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const db = require("../../services/database");

// Primary admin email (OTP always sent here)
const PRIMARY_ADMIN = "bipinlongjam11@gmail.com";

// OTP store
let otpStore = {
  otp: null,
  expiresAt: null,
};

// SEND OTP
exports.sendAdminOtp = async (req, res) => {
  try {
    const otp = Math.floor(100000 + Math.random() * 900000);

    otpStore.otp = otp;
    otpStore.expiresAt = Date.now() + 5 * 60 * 1000; // valid for 5 mins

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: PRIMARY_ADMIN,
        pass: process.env.GMAIL_APP_PASSWORD, // <-- FIXED
      },
    });

    await transporter.sendMail({
      from: PRIMARY_ADMIN,
      to: PRIMARY_ADMIN,
      subject: "CuraFlix Admin Registration OTP",
      text: `Your OTP is ${otp}. Valid for 5 minutes.`,
    });

    res.json({ message: "OTP sent to primary admin email!" });

  } catch (err) {
    console.error("OTP SEND ERROR:", err);
    res.status(500).json({ message: "Error sending OTP" });
  }
};

// VERIFY OTP AND CREATE ADMIN
exports.verifyOtpAndCreateAdmin = async (req, res) => {
  try {
    const { name, email, password, otp } = req.body;

    if (!otpStore.otp) {
      return res.status(400).json({ message: "OTP not requested" });
    }

    if (Date.now() > otpStore.expiresAt) {
      otpStore = {};
      return res.status(400).json({ message: "OTP expired" });
    }

    if (otpStore.otp != otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Clear OTP
    otpStore = {};

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO admin_users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    res.json({ message: "Admin created successfully!" });

  } catch (err) {
    console.error("ADMIN REGISTER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
