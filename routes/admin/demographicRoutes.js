const express = require("express");
const router = express.Router();
const {getDemographicByUser, addDemographic, updateDemographic, deleteDemographic} = require("../../controllers/admin/demographicController");


router.get("/getuser/:userId", getDemographicByUser);

router.post("/add-data", addDemographic);

router.put("/update/:userId", updateDemographic);

router.delete("/delete/:userId", deleteDemographic);

module.exports = router;