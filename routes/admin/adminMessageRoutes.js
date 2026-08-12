const express = require("express");
const router = express.Router();
const messageController = require("../../controllers/admin/adminmessageController");

router.get("/get-messages", messageController.getAllMessages);
router.get("/messages/:id", messageController.openMessage);
router.delete("/:id", messageController.deleteMessage);

module.exports = router;