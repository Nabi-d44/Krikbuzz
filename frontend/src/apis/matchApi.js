import axios from "axios";
import { serverUrl } from "../App";

export const getMatch = async (matchId) => {
  const res = await axios.get(`${serverUrl}/api/matches/${matchId}`);
  // console.log(res)
  return res.data;
};

export const getBalls = async (matchId,since = 0) => {
    const res = await axios.get(`${serverUrl}/api/matches/${matchId}/balls?since=${since}`);
    // console.log(res)
  return res.data
};
