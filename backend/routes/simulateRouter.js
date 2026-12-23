const express = require("express")
const { matchSimulate } = require("../services/simulator")
const { isAuth, isAdmin } = require("../middlewares/isAuth")

const simulateRouter = express.Router()

simulateRouter.post("/:id/simulate",isAuth,isAdmin,matchSimulate)

module.exports = simulateRouter