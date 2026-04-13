const express = require("express");
const router = express.Router();

const {
  addPatientHistory,
  getPatientHistoryByUser,
  updatePatientHistory,
  deletePatientHistory
} = require("../../controllers/admin/historyController");

router.post("/add", addPatientHistory);
router.get("/get/:userId", getPatientHistoryByUser);
router.put("/update/:id", updatePatientHistory);
router.delete("/:id", deletePatientHistory);

module.exports = router;
