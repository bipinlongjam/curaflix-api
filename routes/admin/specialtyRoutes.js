const express = require("express");
const router = express.Router();
const controller = require("../../controllers/admin/specialtyController");

router.get("/", controller.getSpecialties);
router.post("/", controller.addSpecialty);
router.put("/:id", controller.updateSpecialty);
router.delete("/:id", controller.deleteSpecialty);

module.exports = router;
