const express = require("express");
const router = express.Router();

const {
  getParameters,
  addParameter,
  updateParameter,
  deleteParameter
} = require("../../controllers/admin/laboratoryParameterController");

router.get("/", getParameters);
router.post("/add", addParameter);
router.put("/update/:id", updateParameter);
router.delete("/:id", deleteParameter);

module.exports = router;
