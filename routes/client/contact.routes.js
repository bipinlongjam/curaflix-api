
const express = require("express");
const router = express.Router();
const clientCreateMessage  = require("../../controllers/client/contact.controller");   

// Routes
router.post("/create-message", clientCreateMessage.createMessage);
router.get("/message", clientCreateMessage.getMessage);

module.exports = router;
