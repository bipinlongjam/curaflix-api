const express = require("express");
const router = express.Router();

const {
  getAdminDashboard,getTodayEnrolledUsers
} = require("../../controllers/admin/dashboardController");

// -------------------------------------
// ADMIN DASHBOARD ROUTES
// -------------------------------------

// GET Dashboard Stats
router.get("/alldata", getAdminDashboard);
router.get("/today-users", getTodayEnrolledUsers);
module.exports = router;