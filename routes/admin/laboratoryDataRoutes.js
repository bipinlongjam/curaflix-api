const express = require("express");
const router = express.Router();
const {
  getParameters,
  getImagingTests,
  addLabResult,
  getLabResultsByUser,
  updateLabResult,
  deleteLabResult
} = require("../../controllers/admin/laboratoryDataController");

router.get("/parameters", getParameters);
router.get("/imaging-tests", getImagingTests);
router.post("/add", addLabResult);
router.get("/get/:userId", getLabResultsByUser);
router.put("/update/:id", updateLabResult);
router.delete("/delete/:id", deleteLabResult);

module.exports = router;
