const Ball = require("../models/Ball")
const Match = require("../models/Match")

exports.addBall = async (matchId,runs,isWicket)=>{
    const match = await Match.findById(matchId)
    if (!match){
        return null
    }
    match.lastSeq += 1
    match.currentBall += 1
    match.runs += runs
    if(isWicket){
    match.wickets += 1
    }
    const ball = await Ball.create({
        matchId,runs,isWicket, seq : match.lastSeq, ballinOver : match.currentBall,over : match.currentOver, 
        label : isWicket ? "W" : String(runs)
    })
    if(match.currentBall == 6){
        match.currentOver += 1
        match.currentBall = 0
    }
    await match.save()
    return ball
}