const express = require("express");
const router = express.Router();
const featureController = require("../../controllers/admin/featuresManageController");


// CLIENT
router.get("/features", featureController.getFeatures);


// ADMIN CRUD
router.post("/add", featureController.createFeature);
router.put("/update/:id", featureController.updateFeature);
router.delete("/delete/:id", featureController.deleteFeature);


module.exports = router;
