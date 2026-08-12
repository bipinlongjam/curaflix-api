const express = require("express");
const router = express.Router();

const { sendOTPController } = require("../../controllers/admin/msg91Controller");

router.post("/send-otp", sendOTPController);

module.exports = router;