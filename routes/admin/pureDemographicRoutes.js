const express = require("express");
const router = express.Router();

const {
  getDemographicByUser,
  addDemographic,
  updateDemographic,
  deleteDemographic
} = require("../../controllers/admin/pureDemographicController");

// Get demographic by userId
router.get("/getuser/:userId", getDemographicByUser);

// Create demographic
router.post("/add-data", addDemographic);

// Update demographic
router.put("/update/:userId", updateDemographic);

// Delete demographic
router.delete("/delete/:userId", deleteDemographic);

module.exports = router;
