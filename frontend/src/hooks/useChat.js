import { useState, useEffect } from "react"
import { getMessages } from "../apis/chatApi"

export const mergeMessages = (existing, incoming) => {
  const uniqueMessages = new Map();
  for (const message of [...existing, ...incoming]) {
    uniqueMessages.set(message._id, message);
  }
  return Array.from(uniqueMessages.values())
    .sort((a, b) =>
        new Date(a.createdAt) - new Date(b.createdAt) || a._id.localeCompare(b._id),
    ).slice(-50);
};

const useChat = (matchId, connectionCount) => {
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(true);
  const [chatError, setChatError] = useState("");
  useEffect(() => {
    if (connectionCount === 0) return;
    let stopped = false;
    const fetchChatHistory = async () => {
      try {
        setChatLoading(true);
        const data = await getMessages(matchId);
        if (!stopped) {
          setMessages((prev) => mergeMessages(prev, data));
          setChatError("");
        }
      } catch (error) {
        console.log(error);

        if (!stopped) {
          setChatError("Couldn't load chat history");
        }
      } finally {
        if (!stopped) {
          setChatLoading(false);
        }
      }
    };
    fetchChatHistory()
    return ()=>{
        stopped = true
    } 
  },[matchId, connectionCount]);
  return {
    messages,setMessages,chatLoading, chatError
  }
};

export default useChat
