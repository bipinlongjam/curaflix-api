const express = require("express");
const router = express.Router();

const {
  addHPI,
  getHPIByUser,
  updateHPI,
  deleteHPI
} = require("../../controllers/admin/hpiController");

router.post("/add", addHPI);
router.get("/get/:userId", getHPIByUser);
router.put("/update/:id", updateHPI);
router.delete("/:id", deleteHPI);

module.exports = router;
