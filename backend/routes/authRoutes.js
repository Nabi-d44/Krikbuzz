const express = require("express")
const {logout, sendOtp, verifyOtp, resetpassword, postSignup, postLogin } = require("../controllers/authControllers")
const authRouter = express.Router()

authRouter.post("/signup",postSignup)
authRouter.post("/login",postLogin)

// authRouter.post("/sendOtp",sendOtp)
// authRouter.post("/verifyOtp",verifyOtp)
// authRouter.post("/resetpassword",resetpassword)
// authRouter.get("/logout",logout)

module.exports = authRouter