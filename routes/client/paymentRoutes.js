
const express = require("express");
const router = express.Router();

const auth = require("../../middleware/auth");
const paymentController = require("../../controllers/client/paymentController");

const { authMiddleware } = auth;

const {
  createSubscription,
  verifySubscription,
  cancelSubscription,
  handleWebhook,
} = paymentController;

// CREATE SUBSCRIPTION
router.post("/create-subscription", authMiddleware, createSubscription);

// VERIFY SUBSCRIPTION (first payment, from checkout)
router.post("/verify-subscription", authMiddleware, verifySubscription);

// CANCEL SUBSCRIPTION
router.post("/cancel-subscription", authMiddleware, cancelSubscription);

// WEBHOOK
// This is the ONLY body parser that should ever touch this route.
// index.js explicitly skips express.json() for this exact path, so
// this is the single source of truth for req.body / req.rawBody.
router.post(
  "/webhook",
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf; // raw Buffer, required for HMAC signature check
    },
  }),
  handleWebhook
);

module.exports = router;