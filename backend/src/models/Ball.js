const { default: mongoose } = require("mongoose");

const ballSchema = new mongoose.Schema({
    matchId : {type : String, ref : "Match",required : true},
    seq : {type : Number, required : true},
    over : {type : Number, required : true},
    ballinOver : {type : Number, required : true},
    runs : {type : Number, default : 0},
    isWicket : {type : Boolean, default : false},
    label : {type : String, required : true},
    commentary : {type : String, default : ""},
    innings : {type : Number, required : true},
    matchCycle : {type : Number, default : 1, required : true},
    batsman: {type: String},
    bowler: {type: String},
    isLegal: {type: Boolean, default: true},
    extraType: {type: String, enum: ["WD", "NB", null],default: null},
    batterRuns: {type: Number},
},{timestamps : true})

ballSchema.index({matchId : 1,seq : 1},{unique : true})

module.exports = mongoose.model("Ball",ballSchema)