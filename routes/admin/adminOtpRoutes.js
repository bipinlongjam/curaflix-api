const express = require("express");
const router = express.Router();

const {
  sendAdminOtp,
  verifyOtpAndCreateAdmin
} = require("../../controllers/admin/adminOtpController");

// 👉 Step 1: Send OTP
router.post("/send-otp", sendAdminOtp);

// 👉 Step 2: Verify OTP & Create Admin
router.post("/verify", verifyOtpAndCreateAdmin);

module.exports = router;
