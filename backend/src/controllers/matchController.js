const Ball = require("../models/Ball")
const Match = require("../models/Match")
const { addBall } = require("../services/addBall")

exports.matchSimulate = async (req,res)=>{
    try {
        const {runs = 0, isWicket = false} = req.body || {}
        const ball = await addBall(req.params.id, runs, isWicket)
        if(!ball) return res.status(404).json({message : "Match not found"})
        res.status(201).json(ball)
    } catch (error) {
        console.log(error)
        res.status(500).json({message : "Could not add ball"})
    }
}

exports.getMatches = async(req,res)=>{
    try {
        const matches = await Match.find().sort({createdAt : -1})
        res.status(200).json(matches)
    } catch (error) {
        res.status(500).json({message : "Couldn't fetch matches"})
    }
}

exports.getPrevBalls = async (req,res)=>{
    try {
        const since = Number(req.query.since) || 0
        const balls = await Ball.find({matchId : req.params.id,seq : {$gt : since},}).sort({seq : 1})
        res.status(200).json({balls})
    } catch (error) {
    res.status(500).json({ message: "Could not fetch balls" });
    }
}

exports.getMatchById = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });
    res.status(200).json( match );
  } catch (error) {
    res.status(500).json({ message: "Could not fetch match" });
  }
};
