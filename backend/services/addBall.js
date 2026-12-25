const Ball = require("../models/Ball")
const Match = require("../models/Match")
const { broadcast } = require("./wsHub")

exports.addBall = async (matchId,runs,isWicket)=>{
    const match = await Match.findById(matchId)
    if (!match){
        return null
    }
    if(match.wickets == 10 || match.currentOver >= 10){
        match.innings += 1
        match.runs = 0
        match.wickets = 0
        match.currentOver = 0
        match.currentBall = 0
    }
    match.lastSeq += 1
    match.currentBall += 1
    match.runs += runs
    if(isWicket){
    match.wickets += 1
    }
    const ball = await Ball.create({
        matchId,runs,isWicket, seq : match.lastSeq, ballinOver : match.currentBall,over : match.currentOver, 
        label : isWicket ? "W" : String(runs),innings : match.innings
    })
    // console.log("Ball",ball)
    if(match.currentBall == 6){
        match.currentOver += 1
        match.currentBall = 0
    }
    await match.save()
    broadcast(ball.toObject())
    return ball
}