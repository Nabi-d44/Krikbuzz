const Chat = require("../models/Chat")
const Match = require("../models/Match")
const { moderateMessage, localModeration } = require("../services/moderation")
const { broadcastEvent } = require("../services/wsHub")

exports.sendMessage = async (req,res)=>{
    try {
        const {text} = req.body || {}
        if(typeof text !== "string" || !text.trim()){
            return res.status(400).json({message: "Message cannot be empty"})
        }
        if(text.trim().length > 300){
            return res.status(400).json({message: "Message is too long"})
        }
        const match = await Match.findById(req.params.id)
        if(!match){
            return res.status(404).json({message: "Match not found"})
        }
        let isSafe
        try {
            isSafe = await moderateMessage(text.trim())
            // throw new Error("Simulated AI outage")
        } catch (error) {
            console.error("AI unavailable, using local moderation")
            isSafe = localModeration(text.trim())
        }
        if(!isSafe){
             return res.status(422).json({message: "Your message contains inappropriate content"})
        }
        const chat = await Chat.create({matchId: match._id,userId: req.userId, text: text.trim()})
        await chat.populate("userId", "name")
        broadcastEvent(match._id, "chat", chat)
        res.status(201).json(chat)
    } catch (error) {
        console.log(error)

        res.status(500).json({message: "Could not send message"})
    }
}

exports.getMessages = async (req,res)=>{
    try {
        const match = await Match.findById(req.params.id)
        if (!match) {
            return res.status(404).json({message: "Match not found"})
        }
        
        const messages = await Chat.find({matchId: match._id}).sort({createdAt: -1, _id: -1}).limit(50).populate("userId","name").lean()
        res.status(200).json({messages:messages.reverse()})

    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: "Could not fetch messages"
        })

    }
}