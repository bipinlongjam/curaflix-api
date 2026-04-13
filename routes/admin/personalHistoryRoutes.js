const express = require("express");
const router = express.Router();

const {
  addPersonalHistory,
  getPersonalHistoryByUser,
  updatePersonalHistory,
  deletePersonalHistory
} = require("../../controllers/admin/personalHistoryController");

router.post("/add", addPersonalHistory);
router.get("/get/:userId", getPersonalHistoryByUser);
router.put("/update/:id", updatePersonalHistory);
router.delete("/:id", deletePersonalHistory);

module.exports = router;
