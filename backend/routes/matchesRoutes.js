const express = require("express")
const { matchSimulate, getMatches, getPrevBalls, getMatchById } = require("../controllers/matchController")
const { isAuth, isAdmin } = require("../middlewares/isAuth")
const { postPrediction, getLeaderboard } = require("../controllers/predictionController")

const matchesRouter = express.Router()

matchesRouter.get("/",getMatches)
matchesRouter.get("/:id/balls",getPrevBalls)
matchesRouter.post("/:id/simulate",isAuth,isAdmin,matchSimulate)
matchesRouter.get("/:id",getMatchById)
matchesRouter.post("/:id/predictions",isAuth,postPrediction)
matchesRouter.get("/:id/leaderboard",getLeaderboard)

module.exports = matchesRouter