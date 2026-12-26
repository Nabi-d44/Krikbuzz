const Ball = require("../models/Ball")
const Match = require("../models/Match")
const { broadcast } = require("./wsHub")
const {MAX_OVERS,BALLS_PER_OVER,MAX_WICKETS} = require("../config/matchConfig")
const { scorePredictions } = require("./scorePrediction")

exports.addBall = async (matchId,runs,isWicket)=>{
    const match = await Match.findById(matchId)
    if (!match){
        return null
    }
    if(match.wickets >= MAX_WICKETS || match.currentOver >= MAX_OVERS){
        if(match.innings === 2){
            match.innings = 1
            match.matchCycle += 1
        }else{
            match.innings = 2
        }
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
        matchId,matchCycle : match.matchCycle,runs,isWicket, seq : match.lastSeq, ballinOver : match.currentBall,over : match.currentOver, 
        label : isWicket ? "W" : String(runs),innings : match.innings
    })
    if (match.lastSeq > 100) {
    // await Ball.deleteMany({matchId,seq: { $lte: match.lastSeq - 100 },});
    }
    // console.log("Ball",ball)
    if(match.currentBall == BALLS_PER_OVER){
        match.currentOver += 1
        match.currentBall = 0
    }
    await match.save()
    broadcast(ball.toObject())
    if(ball.ballinOver === BALLS_PER_OVER){
        scorePredictions(ball.matchId, ball.matchCycle, ball.innings, ball.over).catch((error)=>{
        console.log("Scoring failed",error)
        })
    }
    return ball
}