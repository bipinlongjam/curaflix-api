const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../../middleware/auth");

const {
  createOrder,
  verifyPayment,
} = require("../../controllers/client/paymentController");

// Create Razorpay Order
router.post("/create-order", authMiddleware, createOrder);

// Verify Payment After Success
router.post("/verify-payment", authMiddleware, verifyPayment);

module.exports = router;
