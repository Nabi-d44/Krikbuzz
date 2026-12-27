import { useState } from "react"
import { askMatch } from "../apis/askApi"

const AskMatch = ({ matchId }) => {
    const suggestions = [
    "Who is the top scorer?",
    "What is the run rate?",
    "How many sixes?",
    "Who is batting?",
    "What happened on the last ball?"
]
    const [question, setQuestion] = useState("")
    const [answer, setAnswer] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleAsk = async (text) => {
    if(!text.trim() || loading) return

    try {
        setLoading(true)
        setError("")
        setAnswer("")
        setQuestion(text)

        const result = await askMatch(matchId, text.trim())

        setAnswer(result)

    } catch(error) {
        setError(
            error.response?.data?.answer ||
            error.response?.data?.message ||
            "Could not answer your question"
        )
    } finally {
        setLoading(false)
    }
}

    return (
    <div style={{ padding: 16 }}>

        <h2>Ask the match</h2>

        <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 16
        }}>
            {suggestions.map(item => (
                <button
                    key={item}
                    onClick={() => handleAsk(item)}
                    disabled={loading}
                    style={{
                        borderRadius: 20,
                        padding: "8px 12px",
                        cursor: "pointer"
                    }}
                >
                    {item}
                </button>
            ))}
        </div>

        <div style={{ display: "flex", gap: 8 }}>

            <input
                type="text"
                placeholder="Ask about this match..."
                aria-label="Ask a match question"
                value={question}
                maxLength={300}
                disabled={loading}
                onChange={e => { setQuestion(e.target.value); setAnswer(""); setError("") }}
                onKeyDown={e => {
                    if(e.key === "Enter" && !e.nativeEvent.isComposing){
                        handleAsk(question)
                    }
                }}
                style={{
                    flex: 1,
                    minWidth: 0,
                    padding: 10
                }}
            />

            <button className="primary send-action" onClick={() => handleAsk(question)}
                disabled={!question.trim() || loading}
            >
                {loading ? "Thinking..." : "Ask"}
            </button>

        </div>

        {error && (
            <p role="alert" >
                {error}
            </p>
        )}

        {answer && (
            <div
                role="status"
                style={{
                    padding: 16,
                    marginTop: 12,
                    background: "#123636",
                    color: "#bcf6df",
                    borderRadius: 10
                }}
            >
                <strong>Match Assistant</strong>
                <p>{answer}</p>
            </div>
        )}

    </div>
)
}

export default AskMatch
