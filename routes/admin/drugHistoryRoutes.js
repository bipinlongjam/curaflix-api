const express = require("express");
const router = express.Router();

const {
  addDrugHistory,
  getDrugHistoryByUser,
  updateDrugHistory,
  deleteDrugHistory
} = require("../../controllers/admin/drugHistoryController");

router.post("/add", addDrugHistory);
router.get("/get/:userId", getDrugHistoryByUser);
router.put("/update/:id", updateDrugHistory);
router.delete("/:id", deleteDrugHistory);

module.exports = router;
