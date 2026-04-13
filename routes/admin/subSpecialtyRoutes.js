const express = require("express");
const router = express.Router();
const controller = require("../../controllers/admin/subSpecialtyController");

router.get("/", controller.getSubSpecialties);
router.post("/", controller.addSubSpecialty);
router.put("/:id", controller.updateSubSpecialty);
router.delete("/:id", controller.deleteSubSpecialty);

module.exports = router;
