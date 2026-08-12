const openai = require("../../services/openaiClient");

exports.chatWithAgent = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful voice assistant. Keep responses natural and conversational.",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    return res.status(200).json({
      success: true,
      reply: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("OpenAI Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// TEXT TO SPEECH
// =========================
exports.textToSpeech = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Text is required",
      });
    }

    const mp3 = await openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "alloy",
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());

    res.setHeader("Content-Type", "audio/mpeg");
    res.send(buffer);
  } catch (error) {
    console.error("TTS Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};