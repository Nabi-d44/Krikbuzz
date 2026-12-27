export default function Leaderboard({ leaderboard, error }) {
  if(error) return <p role="alert">{error}</p>
  if(!leaderboard.length) return <p className="empty">Rankings appear after the first predicted over.</p>
  return <ol className="ranks">{leaderboard.map((p,i) =>
    <li key={p.userId}><span>{i+1}</span><strong className="truncate">{p.name}</strong><b>{p.totalPoints} pts</b></li>
  )}</ol>
}
