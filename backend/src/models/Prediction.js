const {default: mongoose} = require("mongoose")

const predictionSchema = new mongoose.Schema({
    userId : {type : mongoose.Schema.Types.ObjectId, ref : "User", required : true},
    matchId : {type : String, ref : "Match", required : true},
    innings : {type : Number, required : true},
    over : {type : Number, required : true},
    bucket : {type : String, enum : ["0-5","6-10","11+"], required : true},
    points : {type : Number, default : null},
    matchCycle : {type : Number, default : 1, required : true}
},{timestamps : true})

predictionSchema.index({userId : 1, matchId : 1, matchCycle : 1, innings : 1, over : 1},{unique : true})

module.exports = mongoose.model("Prediction",predictionSchema)