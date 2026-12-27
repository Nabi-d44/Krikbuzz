import { useState, useEffect, useRef } from "react"
import { getLeaderboard } from "../apis/predictionApi"

const useLeaderboard = (matchId, connectionCount) => {
    const [leaderboard, setLeaderboard] = useState([])
    const [leaderboardError, setLeaderboardError] = useState("")

    const revision = useRef(0)

    useEffect(()=>{
        if(connectionCount === 0) return
        let stopped = false
        const initialRevision = revision.current
        const fetchLeaderboard = async ()=>{
            try {
                const data = await getLeaderboard(matchId)
                if(!stopped && revision.current === initialRevision){
                    setLeaderboard(data)
                    setLeaderboardError("")
                }

            } catch (error) {
                if(!stopped && revision.current === initialRevision){
                    setLeaderboardError("Couldn't load leaderboard")
                }
            }
        }
        fetchLeaderboard()
        return ()=>{
            stopped = true
        }
    },[matchId, connectionCount])
    return {leaderboard,setLeaderboard,leaderboardError,setLeaderboardError,revision}
}

export default useLeaderboard