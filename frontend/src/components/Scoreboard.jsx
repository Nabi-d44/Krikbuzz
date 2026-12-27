import Stadium from "./Stadium"

export function Delivery({ ball }) {
  const tone = ball.isWicket ? "wicket" : ball.extraType ? "extra" : ball.runs === 6 ? "six" : ball.runs === 4 ? "four" : ""
  return <span className={"delivery " + tone}>{ball.label}</span>
}

export default function Scoreboard({ match, balls, connected, active }) {
  const { innings, teamA, teamB, currentOver, currentBall, runs, wickets } = match
  const legal = currentOver * 6 + currentBall
  const recent = balls.filter(b => b.innings === innings && b.matchCycle === match.matchCycle).slice(0,6).reverse()
  const name = team => team === "Aus" ? "Australia" : team
  return <section className="hero" aria-label="Live scoreboard">
    <Stadium/>
    <div className="relative">
      <div className="eyebrow flex items-center gap-3">
        <span className={connected && active ? "live" : "offline"} role="status">{!connected ? "Connecting" : active ? "\u25cf Live" : "Waiting"}</span>
        T10 <span>·</span> {innings === 1 ? "1st" : "2nd"} innings
      </div>
      <h1>{name(teamA)} <small>vs</small> {name(teamB)}</h1>
      <div className="score" aria-live="polite">
        <b>{runs}<span>/</span>{wickets}</b>
        <span>{currentOver}.{currentBall} ov</span>
      </div>
      <div className="stats">{name(innings === 1 ? teamA : teamB)} batting <span>CRR <b>{legal ? (runs*6/legal).toFixed(2) : "—"}</b></span></div>
    </div>
    <div className="recent"><span className="eyebrow">Last 6</span>
      {recent.map(b => <Delivery key={b.seq} ball={b}/>)}
      {!recent.length && "Waiting for play"}
    </div>
  </section>
}
