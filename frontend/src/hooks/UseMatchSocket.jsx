import { useState, useEffect, useRef } from "react";
import { serverUrl } from "../App";
import { getBalls, getMatch } from "../apis/matchApi";
import useLeaderboard from "./useLeaderboard"
import useChat,{ mergeMessages } from "./useChat";
import useBallFeed, {addBallToFeed,updateCommentary} from "./useBallFeed"


const UseMatchSocket = (matchId) => {
  const [connected,setConnected] = useState(false)
  const [active,setActive] = useState(false)
  const [connectionCount, setConnectionCount] = useState(0)
  const {match,setMatch,balls,setBalls,loading,setLoading,lastSeq} = useBallFeed()
  const {messages,setMessages,chatLoading,chatError} = useChat(matchId, connectionCount)
  const {leaderboard,setLeaderboard,leaderboardError,setLeaderboardError,
    revision} = useLeaderboard(matchId, connectionCount)

  const currentCycle = useRef(null)
  useEffect(() => {
    let ws,timer,activityTimer,stopped = false;
    lastSeq.current = 0;

    
    const connect = () => {
      const url = serverUrl.replace(/^http/, "ws");
      ws = new WebSocket(`${url}/ws?matchId=${matchId}&since=${lastSeq.current}`,);

      ws.onopen = async () => {
        if(stopped) return
        setConnected(true)
        setConnectionCount(prev => prev + 1)
        try {
        const latestMatch = await getMatch(matchId)

        if(!stopped){
            setMatch(prev =>!prev || latestMatch.lastSeq >= prev.lastSeq ? latestMatch : prev)
          }
    } catch(error) {
        console.error("Scoreboard sync failed", error)
    }
      }

      ws.onmessage = (event) => {
        if (stopped) return
        const message = JSON.parse(event.data);
        // console.log("Message",message)
        if(message.type === "chat"){
          setMessages(prev => mergeMessages(prev,[message.data]))
          return
        }
        if(message.type === "leaderboard"){
          // console.log("Leaderboard received",message.data)
          if(message.data.matchCycle < currentCycle.current){
            return
          }
          currentCycle.current = message.data.matchCycle
          revision.current += 1
          setLeaderboard(message.data.leaderboard)
          setLeaderboardError("")
          return
        }
        if(message.type === "commentary"){
          setBalls(prev => updateCommentary(prev,message.data))
          return
        }
        if(message.type !== "ball") return
        const ball = message
        if (ball.seq <= lastSeq.current) return;
        lastSeq.current = ball.seq;
        setActive(true)
        clearTimeout(activityTimer)
        activityTimer = setTimeout(() => setActive(false), 10000)
        if(ball.matchCycle > currentCycle.current){
          currentCycle.current = ball.matchCycle
          revision.current += 1
          setLeaderboard([])
          setLeaderboardError("")
        }
        setBalls((prev) => addBallToFeed(prev,ball) )
        if(ball.scoreboard){
          setMatch(prev=>({...prev,...ball.scoreboard}))
        }
      };
      ws.onclose = () => {
        if (!stopped) setConnected(false)
        if (!stopped) timer = setTimeout(connect, 2000);
      };
    };
    const start = async ()=>{
        try {
        const matchRes = await getMatch(matchId)
        const ballsData = await getBalls(matchId, Math.max(0, matchRes.lastSeq - 100))
        if (stopped) return;
        const list = ballsData.balls;
        lastSeq.current = list.at(-1)?.seq || 0;
        currentCycle.current = matchRes.matchCycle
        setMatch(matchRes);
        setBalls(list.slice(-100).reverse());
        connect();                    // go live after the first load
      } catch (err) {
        console.error("Error loading match:", err);
      } finally {
        if (!stopped) setLoading(false);
      }
    }
    start()

    return () => {
        stopped = true;
      clearTimeout(timer);
      clearTimeout(activityTimer)
      ws?.close();
    };
  }, [matchId,setMessages,setLeaderboard,setLeaderboardError,
    revision,setBalls,setMatch,setLoading,lastSeq]);
  return { active, connected, match, balls, loading, leaderboard, leaderboardError, messages, chatLoading, chatError };
};

export default UseMatchSocket;
