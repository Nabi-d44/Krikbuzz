const { addBall } = require("./addBall")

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