const express = require("express");
const router = express.Router();

const {
  addImmunizationHistory,
  getImmunizationHistoryByUser,
  updateImmunizationHistory,
  deleteImmunizationHistory
} = require("../../controllers/admin/immunizationHistoryController");

router.post("/add", addImmunizationHistory);
router.get("/get/:userId", getImmunizationHistoryByUser);
router.put("/update/:id", updateImmunizationHistory);
router.delete("/:id", deleteImmunizationHistory);

module.exports = router;
