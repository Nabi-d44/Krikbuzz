import axios from "axios"
import { serverUrl } from "../App"

export const getLeaderboard = async (matchId)=>{
    const res = await axios.get(`${serverUrl}/api/matches/${matchId}/leaderboard`)
    console.log("Leaderboardata",res.data)
    return res.data
}