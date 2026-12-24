const express = require("express")
const { matchSimulate, getMatches, getPrevBalls, getMatchById } = require("../controllers/matchController")
const { isAuth, isAdmin } = require("../middlewares/isAuth")

const matchesRouter = express.Router()

matchesRouter.get("/",getMatches)
matchesRouter.get("/:id/balls",getPrevBalls)
matchesRouter.post("/:id/simulate",isAuth,isAdmin,matchSimulate)
matchesRouter.get("/:id",getMatchById)

module.exports = matchesRouter