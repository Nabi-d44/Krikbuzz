const messageHistory = new Map()

const WINDOW_MS = 10000
const MAX_MESSAGES = 5

exports.chatRateLimit = (req,res,next)=>{
    const userId = req.userId
    const now = Date.now()
    const history = messageHistory.get(userId) || []
    // console.log(messageHistory)
    const recentMessages = history.filter(timestamp => now - timestamp < WINDOW_MS)
    if(recentMessages.length >= MAX_MESSAGES){
        return res.status(429).json({message: "Too many messages. Please wait."})
    }
    recentMessages.push(now)
    messageHistory.set(userId, recentMessages)
    next()
}

setInterval(()=>{
    const now = Date.now()
    for (const [userId, timestamps] of messageHistory){
        const lastMessage = timestamps[timestamps.length - 1]
        if(now - lastMessage >= WINDOW_MS){
            messageHistory.delete(userId)
        }
    }
},60000).unref()