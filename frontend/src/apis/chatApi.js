import { serverUrl } from "../App"
import axios from "axios"

export const getMessages = async (matchId)=>{
    const res = await axios.get(`${serverUrl}/api/matches/${matchId}/chat`)
    return res.data.messages
}

export const sendMessage = async (matchId, text) => {
    const res = await axios.post(`${serverUrl}/api/matches/${matchId}/chat`,{ text },{ withCredentials: true })
    return res.data
}