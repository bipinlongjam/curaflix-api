const express = require("express");
const router = express.Router();
const featureController = require("../../controllers/client/featureController");


// CLIENT
router.get("/features", featureController.getFeatures);


// ADMIN CRUD
router.post("/admin/features", featureController.createFeature);
router.put("/admin/features/:id", featureController.updateFeature);
router.delete("/admin/features/:id", featureController.deleteFeature);


module.exports = router;
