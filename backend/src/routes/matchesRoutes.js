const express = require("express")
const { matchSimulate, getMatches, getPrevBalls, getMatchById } = require("../controllers/matchController")
const { isAuth, isAdmin } = require("../middlewares/isAuth")
const { postPrediction, getLeaderboard } = require("../controllers/predictionController")
const { sendMessage, getMessages } = require("../controllers/chatController")
const { chatRateLimit } = require("../middlewares/chatRateLimit")
const { askMatch } = require("../controllers/askController")

const matchesRouter = express.Router()

matchesRouter.get("/",getMatches)
matchesRouter.get("/:id/balls",getPrevBalls)
matchesRouter.post("/:id/simulate",isAuth,isAdmin,matchSimulate)
matchesRouter.get("/:id",getMatchById)
matchesRouter.post("/:id/predictions",isAuth,postPrediction)
matchesRouter.get("/:id/leaderboard",getLeaderboard)
matchesRouter.post("/:id/chat",isAuth,chatRateLimit,sendMessage)
matchesRouter.get("/:id/chat",getMessages)
matchesRouter.post("/:id/ask",askMatch)

module.exports = matchesRouter