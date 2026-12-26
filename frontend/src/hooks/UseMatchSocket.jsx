import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { getBalls, getMatch } from "../apis/matchApi";
import { getLeaderboard } from "../apis/predictionApi";

const UseMatchSocket = (matchId) => {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([])
  const [leaderboardError, setLeaderboardError] = useState("")
  const lastSeq = useRef(0);
  const currentCycle = useRef(null)
  useEffect(() => {
    let ws,timer,stopped = false;
    lastSeq.current = 0;
    const connect = () => {
      const url = serverUrl.replace(/^http/, "ws");
      ws = new WebSocket(`${url}/ws?matchId=${matchId}&since=${lastSeq.current}`,);

      ws.onopen = async ()=>{
        try {
          const data = await getLeaderboard(matchId)
          if(!stopped){
            setLeaderboard(data)
            setLeaderboardError("")
          }
        } catch (error) {
          console.log(error)

        if(!stopped){
          setLeaderboardError("Couldn't load leaderboard")
        }
        }
      }

      ws.onmessage = async (event) => {
        const message = JSON.parse(event.data);
        // console.log("Message",message)
        if(message.type === "leaderboard"){
          // console.log("Leaderboard received",message.data)
          if(message.data.matchCycle < currentCycle.current){
            return
          }
          currentCycle.current = message.data.matchCycle
          setLeaderboard(message.data.leaderboard)
          setLeaderboardError("")
          return
        }
        if(message.type !== "ball") return
        const ball = message
        if (ball.seq <= lastSeq.current) return;
        lastSeq.current = ball.seq;
        if(ball.matchCycle > currentCycle.current){
          currentCycle.current = ball.matchCycle
          setLeaderboard([])
        }
        setBalls((prev) => [ball, ...prev]);
        const res = await getMatch(matchId);
        if (!stopped) setMatch(res);
      };
      ws.onclose = () => {
        if (!stopped) timer = setTimeout(connect, 2000);
      };
    };
    const start = async ()=>{
        try {
        const [matchRes, ballsData] = await Promise.all([
          getMatch(matchId),getBalls(matchId, 0),
        ]);
        if (stopped) return;
        const list = ballsData.balls;
        lastSeq.current = list.at(-1)?.seq || 0;
        currentCycle.current = matchRes.matchCycle
        setMatch(matchRes);
        setBalls([...list].reverse());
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
      ws?.close();
    };
  }, [matchId]);
  return { match, balls, loading, leaderboard, leaderboardError };
};

export default UseMatchSocket;
