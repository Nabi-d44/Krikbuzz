const express = require("express")
const {logout, sendOtp, verifyOtp, resetpassword, postSignup, postLogin, getCurrentUser } = require("../controllers/authControllers")
const { isAuth } = require("../middlewares/isAuth")
const authRouter = express.Router()

authRouter.post("/signup",postSignup)
authRouter.post("/login",postLogin)
authRouter.get("/me", isAuth, getCurrentUser)
authRouter.post("/logout", logout)

// authRouter.post("/sendOtp",sendOtp)
// authRouter.post("/verifyOtp",verifyOtp)
// authRouter.post("/resetpassword",resetpassword)
// authRouter.get("/logout",logout)

module.exports = authRouter