const Prediction = require("../models/Prediction")

exports.fetchLeaderboard = async(matchId, matchCycle)=>{
    return Prediction.aggregate([
          {$match : {matchId ,matchCycle, points : {$ne : null}}},
          {$group : {_id : "$userId",totalPoints : {$sum : "$points"},totalPredictions : {$sum : 1}}},
          {$sort : {totalPoints : -1, _id : 1}},
          {$lookup : {from :"users",localField :"_id",foreignField: "_id",as: "user"}},
          {$unwind: "$user"},
          {$project : {_id :0,userId :"$_id",name :"$user.name",totalPoints :1, totalPredictions: 1}}
    ])
}
//calculate leaderboard from predictions and return it