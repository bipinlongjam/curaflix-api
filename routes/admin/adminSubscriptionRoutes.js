// const express = require("express");
// const router = express.Router();

// const {
//    createAdminOrder,
//   verifyAdminPayment
// } = require("../../controllers/admin/adminSubscriptionController");

// // add subscription manually by admin
// router.post("/create-order", createAdminOrder);

// // verify payment + activate subscription
// router.post("/verify-payment", verifyAdminPayment);

// module.exports = router;

const express = require("express");
const router = express.Router();

const {
    activateSubscription,
} = require("../../controllers/admin/adminSubscriptionController");

router.post("/activate", activateSubscription);

module.exports = router;