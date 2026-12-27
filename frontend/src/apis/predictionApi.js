import axios from "axios"
import { serverUrl } from "../App"

export const getLeaderboard = async (matchId)=>{
    const res = await axios.get(`${serverUrl}/api/matches/${matchId}/leaderboard`)
    return res.data
}

export const submitPrediction = async (matchId,innings,over,
    bucket) => {
    const res = await axios.post(`${serverUrl}/api/matches/${matchId}/predictions`,{ innings, over, bucket },{ withCredentials: true })

    return res.data
}