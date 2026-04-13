// const { GoogleGenerativeAI } = require("@google/generative-ai");

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// module.exports = genAI;

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseUrl: "https://generativelanguage.googleapis.com/v1"
});

module.exports = genAI;
