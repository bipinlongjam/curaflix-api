const express = require("express");
const router = express.Router();

const {
  addGPE,
  getGPEByUser,
  updateGPE,
  deleteGPE
} = require("../../controllers/admin/generalPhysicalExamController");

router.post("/add", addGPE);
router.get("/get/:userId", getGPEByUser);
router.put("/update/:id", updateGPE);
router.delete("/:id", deleteGPE);

module.exports = router;
