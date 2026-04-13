const express = require("express");
const router = express.Router();

const {
  addMOHistory,
  getMOHistoryByUser,
  updateMOHistory,
  deleteMOHistory
} = require("../../controllers/admin/menstrualObstetricController");

router.post("/add", addMOHistory);
router.get("/get/:userId", getMOHistoryByUser);
router.put("/update/:id", updateMOHistory);
router.delete("/:id", deleteMOHistory);

module.exports = router;
