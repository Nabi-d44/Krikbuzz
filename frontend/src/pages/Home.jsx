import Leaderboard from "../components/Leaderboard";
import UseMatchSocket from "../hooks/UseMatchSocket";

const Home = () => {

  const { match, balls, loading, leaderboard, leaderboardError } = UseMatchSocket("demo")

  if (loading) return <p style={{ padding: 20 }}>Loading match...</p>;
  if (!match) return <p style={{ padding: 20 }}>Match not found.</p>;
  return ( 
    <div style={{ maxWidth: 500, margin: "20px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      {/* Scorecard */}
      <div style={{ background: "#0f172a", color: "white", padding: 20, borderRadius: 10 }}>
        <h2 style={{ margin: 0 }}>{match.teamA} vs {match.teamB}</h2>
        <h1 style={{ margin: "10px 0" }}>
          {match.runs}/{match.wickets}{" "}
          <span style={{ fontSize: 18, color: "#94a3b8" }}>
            ({match.currentOver}.{match.currentBall} ov)
          </span>
        </h1>
        {/* <button  style={{ padding: "8px 14px", cursor: "pointer" }}>
          Manual Refresh
        </button> */}
      </div>
          <Leaderboard leaderboard={leaderboard} error={leaderboardError}/>
      {/* Ball-by-Ball List */}
      <h3>Ball-by-Ball Feed</h3>
      {balls.map((b) => (
        <div
          key={b._id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: 10,
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: b.isWicket ? "#ef4444" : "#22c55e",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
            }}
          >
            {b.label}
          </span>
          <div>
            <strong>Over {b.over}.{b.ballinOver}</strong> — Seq #{b.seq}
          </div>
        </div>
      ))}
    </div>
  )
}

export default Home