const groq = require("../config/groq")
const Ball = require("../models/Ball")
const { broadcastEvent } = require("./wsHub")

const commentaryPrompt = `
You are a live cricket commentator.

Generate exactly one short sentence of cricket commentary.

Rules:
- Use only the provided ball data.
- Use only the batsman and bowler names provided in the ball data.
- Never invent additional player names, shot directions or dismissal types.
- Never invent shot directions or fielding positions.
- Never invent dismissal types.
- Never invent match scores or statistics.
- Keep the commentary under 20 words.
- Return only commentary without explanations.
`
function fallbackCommentary(ball){
    if(ball.extraType === "WD"){
    return "Wide ball! One extra run."
    }

    if(ball.extraType === "NB"){
    return "No-ball! One extra run."
    }
    if(ball.isWicket) return "Wicket! A breakthrough for the bowling side."

    if(ball.runs === 0) return "Dot ball. No runs added."

    if(ball.runs === 4) return "Four runs!"

    if(ball.runs === 6) return "Six! A big hit!"

    if(ball.runs === 1) return "A single added to the score."

    return `${ball.runs} runs added to the score.`
}
let nextAllowedRequest = 0
async function generateCommentary(ball){
    const now = Date.now()
    if(now < nextAllowedRequest){
        return fallbackCommentary(ball)
    }
    nextAllowedRequest = now + 6100
    try {
        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
             messages: [
                {
                    role: "system",
                    content: commentaryPrompt
                },
                {
                    role: "user",
                    content: JSON.stringify({
                        runs: ball.runs,
                        isWicket: ball.isWicket,
                        over: ball.over,
                        ballinOver: ball.ballinOver,
                        innings: ball.innings,
                        batsman: ball.batsman,
                        bowler: ball.bowler,
                        extraType: ball.extraType,
                        isLegal: ball.isLegal,
                        batterRuns: ball.batterRuns,
                    })
                }
            ],
            temperature: 0.6
        }, {
            timeout: 5000,
            maxRetries: 0
        })
        const commentary = response.choices[0].message.content?.trim()
        if(!commentary || commentary.length > 200){
            return fallbackCommentary(ball)
        }
        return commentary
    } catch (error) {
        console.error("AI commentary unavailable",{
        seq: ball.seq,
        status: error.status,
        name: error.name,
        message: error.message
    })

        return fallbackCommentary(ball)
    }
}

exports.processCommentary = async(ball)=>{
    const commentary = await generateCommentary(ball)
    await Ball.updateOne({_id: ball._id},{$set: {commentary}})
    broadcastEvent(ball.matchId, "commentary", {seq:ball.seq, commentary})
}