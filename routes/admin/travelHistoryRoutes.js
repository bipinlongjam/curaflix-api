const express = require("express");
const router = express.Router();

const {
  addTravelHistory,
  getTravelHistoryByUser,
  updateTravelHistory,
  deleteTravelHistory
} = require("../../controllers/admin/travelHistoryController");

router.post("/add", addTravelHistory);
router.get("/get/:userId", getTravelHistoryByUser);
router.put("/update/:id", updateTravelHistory);
router.delete("/:id", deleteTravelHistory);

module.exports = router;
