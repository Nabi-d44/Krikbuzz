import axios from "axios"
import { serverUrl } from "../App"

export const askMatch = async (matchId, question) => {
    const res = await axios.post(`${serverUrl}/api/matches/${matchId}/ask`,{ question })

    return res.data.answer
}