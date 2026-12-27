import { useState } from "react"
import { useSelector } from "react-redux"
import { Activity, MessagesSquare, Sparkles, Trophy, UserRound } from "lucide-react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import Auth from "@/components/Auth"
import Scoreboard, { Delivery } from "@/components/Scoreboard"
import Chat from "@/components/Chat"
import Prediction from "@/components/Prediction"
import Leaderboard from "@/components/Leaderboard"
import AskMatch from "@/components/AskMatch"
import useMatchSocket from "@/hooks/UseMatchSocket"

function Feed({ balls }) {
  if (!balls.length) return <p className="empty">Waiting for the first ball.</p>
  return <ol className="feed">{balls.map(ball => (
    <li key={ball.seq}>
      <span className="over">{ball.over}.{ball.ballinOver}</span>
      <Delivery ball={ball} />
      <div>
        <strong>{ball.bowler && ball.batsman ? ball.bowler + " to " + ball.batsman : "Delivery " + ball.seq}</strong>
        <p>{ball.commentary || (ball.extraType ? "Extra run" : ball.isWicket ? "Wicket" : ball.runs + " runs")}</p>
      </div>
    </li>
  ))}</ol>
}

export default function Home() {
  const { match, balls, loading, active, connected, leaderboard, leaderboardError, messages, chatLoading, chatError } = useMatchSocket("demo")
  const { user, loading: busy } = useSelector(state => state.auth)
  const [open, setOpen] = useState(false)
  const login = () => setOpen(true)
  const nextOver = match && match.currentOver + Number(match.overStarted || match.currentBall > 0)

  return <>
    <header><div className="wrap flex items-center justify-between">
      <div className="brand"><img src="/favicon.svg" alt="" width="32" height="32"/>Krikbuzz <span>Live</span></div>
      {user ? <Auth/> : <Button variant="outline" disabled={busy} onClick={login}><UserRound/>Sign in</Button>}
    </div></header>
    <Dialog open={open && !user} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>Join Krikbuzz Live</DialogTitle>
        <DialogDescription>Sign in or create an account to predict and chat.</DialogDescription>
        <Auth onSuccess={() => setOpen(false)}/>
      </DialogContent>
    </Dialog>
    <main className="wrap">
      {loading ? <p role="status" className="hero animate-pulse">Loading match…</p> :
        !match ? <div className="panel empty" role="alert">Couldn't load the match. <Button onClick={() => location.reload()}>Retry</Button></div> :
        <>
          <Scoreboard match={match} balls={balls} connected={connected} active={active}/>
          <div className="dashboard">
            <Tabs defaultValue="feed" className="panel stream min-w-0">
              <TabsList aria-label="Match activity" variant="line">
                <TabsTrigger value="feed"><Activity/>Commentary</TabsTrigger>
                <TabsTrigger value="chat"><MessagesSquare/>Fan chat</TabsTrigger>
                <TabsTrigger value="ask"><Sparkles/>Ask AI</TabsTrigger>
              </TabsList>
              <TabsContent value="feed"><Feed balls={balls}/></TabsContent>
              <TabsContent value="chat" keepMounted><Chat matchId={match._id} messages={messages} loading={chatLoading} error={chatError} onLogin={login}/></TabsContent>
              <TabsContent value="ask" keepMounted><AskMatch key={match.matchCycle} matchId={match._id}/></TabsContent>
            </Tabs>
            <aside className="grid content-start gap-5 min-w-0">
              <Prediction key={[user?.id,match.matchCycle,match.innings,nextOver].join("-")} match={match} nextOver={nextOver} onLogin={login}/>
              <section className="panel pad"><h2><Trophy/>Leaderboard</h2>
                <Leaderboard leaderboard={leaderboard} error={leaderboardError}/>
              </section>
            </aside>
          </div>
        </>}
    </main>
  </>
}
