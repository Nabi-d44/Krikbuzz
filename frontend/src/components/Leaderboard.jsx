import { useState, useEffect } from "react"
import { getLeaderboard } from "../apis/predictionApi"

const Leaderboard = ({ leaderboard, error }) => {
    // console.log("Leaderboard compo",leaderboard)

    return (
        <div style={{ padding: 16 }}>
            <h2>🏆 Leaderboard</h2>

            {error && <p role="alert">{error}</p>}

            {!error && leaderboard.length === 0 && (
                <p>No scored predictions yet.</p>
            )}

            {leaderboard.map((player, index) => (
                <div
                    key={player.userId}
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: 12,
                        borderBottom: "1px solid #ddd"
                    }}
                >
                    <span>
                        {index + 1}. {player.name}
                    </span>

                    <strong>
                        {player.totalPoints} pts
                    </strong>
                </div>
            ))}
        </div>
    )
}

export default Leaderboard