const { default: mongoose } = require("mongoose");

const matchSchema = new mongoose.Schema({
    _id : {type : String},
    teamA : { type : String, required : true},
    teamB : {type : String, required : true},
    status : {type : String, enum : ["upcoming","live","completed"],default : "live"},
    runs : {type : Number, default : 0},
    wickets: {type : Number, default : 0},
    currentOver : {type : Number, default : 0},
    currentBall : {type : Number, default : 0},
    lastSeq : {type : Number, default : 0}, //using it to track the last sequence number of the ball bowled in the match
    innings : {type : Number, default : 1},
    matchCycle : {type : Number, default : 1, required : true},
    strikerIndex: {type: Number, default:0},
    nonStrikerIndex: {type: Number,default:1},
    nextBatterIndex: {type: Number,default:2},
    overStarted: {type: Boolean, default: false},
},{timestamps:true})

module.exports = mongoose.model("Match",matchSchema)