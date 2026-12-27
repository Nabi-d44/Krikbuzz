const Groq = require("groq-sdk")

const groq = new Groq({apiKey: process.env.GROQ_API_KEY, timeout: 5000, maxRetries: 1})

module.exports = groq