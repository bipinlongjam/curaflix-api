const express = require("express");
const router = express.Router();
const {
  addComplaint,
  getComplaintsByUser,
  updateComplaint,
  deleteComplaint
} = require("../../controllers/admin/chiefComplaintController");

router.post("/add/", addComplaint);
router.get("/get/:userId", getComplaintsByUser);
router.put("/update/:id", updateComplaint);
router.delete("/:id", deleteComplaint);

module.exports = router;
