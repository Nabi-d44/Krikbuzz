import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { getBalls, getMatch } from "../apis/matchApi";

const UseMatchSocket = (matchId) => {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const lastSeq = useRef(0);
  useEffect(() => {
    let ws,timer,stopped = false;
    lastSeq.current = 0;
    const connect = () => {
      const url = serverUrl.replace(/^http/, "ws");
      ws = new WebSocket(`${url}/ws?matchId=${matchId}&since=${lastSeq.current}`,);

      ws.onmessage = async (event) => {
        const ball = JSON.parse(event.data);
        if (ball.seq <= lastSeq.current) return;
        lastSeq.current = ball.seq;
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
  return { match, balls, loading };
};

export default UseMatchSocket;
