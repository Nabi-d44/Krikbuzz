const Ball = require("../models/Ball")
const Prediction = require("../models/Prediction")
const { fetchLeaderboard } = require("./leaderboard")
const { broadcastEvent } = require("./wsHub")

function getBucket(runs) {
    if(runs <= 5){
        return "0-5"
    }
    if(runs <= 10){
        return "6-10"
    }
    return "11+"
}

function calculatePoints(predictedBucket,actualBucket){
    const buckets = ["0-5", "6-10", "11+"]
    const predictedIndex = buckets.indexOf(predictedBucket)
    const actualIndex = buckets.indexOf(actualBucket)

    if(predictedIndex === -1 || actualIndex === -1){
        throw new Error("Invalid prediction bucket")
    }
    const difference = Math.abs(predictedIndex - actualIndex)

    if(difference === 0) return 10
    if(difference === 1) return 3

    return 0
}

exports.scorePredictions = async (matchId, matchCycle, innings, over)=>{
    const filter = 
    {matchId : matchId, matchCycle : matchCycle, innings : innings, over : over}
    const balls = await Ball.find(filter).select("runs").lean()
    // console.log("scorePrediction",balls)
    const totalRuns = balls.reduce((sum,balls)=>{
        return sum + balls.runs},0)
    const actualBucket = getBucket(totalRuns)
    const predictions = await Prediction.find({...filter,points : null}).lean() //will get array of unscored predictions of that over
    if(predictions.length === 0) return
    const operations = predictions.map((prediction)=>{
        const points = calculatePoints(prediction.bucket,actualBucket)
        return {
            updateOne : {
                filter : {_id : prediction._id,points : null},
                update : {$set : {points}}
            }
        }
    })
    await Prediction.bulkWrite(operations)
    const leaderboard = await fetchLeaderboard(matchId,matchCycle)
    broadcastEvent(matchId,"leaderboard",{matchCycle,leaderboard})
}