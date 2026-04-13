const express = require("express");
const router = express.Router();

const {
  addTreatmentHistory,
  getTreatmentHistoryByUser,
  updateTreatmentHistory,
  deleteTreatmentHistory,
} = require("../../controllers/admin/treatmentHistoryController");

router.post("/add", addTreatmentHistory);
router.get("/get/:userId", getTreatmentHistoryByUser);
router.put("/update/:id", updateTreatmentHistory);
router.delete("/:id", deleteTreatmentHistory);

module.exports = router;
