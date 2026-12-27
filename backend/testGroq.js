require("dotenv").config()

const groq = require("./config/groq")

const testGroq = async () => {
    try {
        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "system",
                    content: "You are a cricket commentator"
                },
                {
                    role: "user",
                    content: "Describe a six in one short sentence."
                }
            ],
            temperature: 0.7
        })
        console.log("Response",response)
        console.log("Responsechoices",response.choices[0].message.content)
    } catch (error) {
        console.error(error.message)
    }
}
testGroq()