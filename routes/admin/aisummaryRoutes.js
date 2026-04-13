const express = require("express");
const {generateAISummary} = require("../../controllers/admin/AISummaryController")

const router = express.Router();

router.get("/get-summary/:userId", generateAISummary);


module.exports = router;
