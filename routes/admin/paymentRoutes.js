const express = require("express");
const router = express.Router();

const {
  createAdminOrder,
  verifyAdminPayment,
} = require("../../controllers/admin/adminPaymentController");

/* ADMIN PAYMENT ROUTES */

router.post("/create-order", createAdminOrder);
router.post("/verify-payment", verifyAdminPayment);

module.exports = router;