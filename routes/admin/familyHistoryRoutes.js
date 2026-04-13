const express = require("express");
const router = express.Router();

const {
  addFamilyHistory,
  getFamilyHistoryByUser,
  updateFamilyHistory,
  deleteFamilyHistory,
} = require("../../controllers/admin/familyHistoryController");

router.post("/add", addFamilyHistory);
router.get("/get/:userId", getFamilyHistoryByUser);
router.put("/update/:id", updateFamilyHistory);
router.delete("/:id", deleteFamilyHistory);

module.exports = router;
