const express = require("express");
const router = express.Router();

const {
  chatWithAgent,
  textToSpeech,
} = require("../../controllers/client/voiceAgentController");

router.post("/chat", chatWithAgent);

router.post("/speech", textToSpeech);

module.exports = router;