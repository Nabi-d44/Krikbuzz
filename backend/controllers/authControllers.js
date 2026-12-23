const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
// const { cookieOptions } = require("../configs/cookieOption")
const User = require("../models/usermodel")
const {cookieOptions} = require("../config/cookieOption")

exports.postSignup = async (req,res,next)=>{
    try{
    const {name,email,password,role} = req.body   
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if(await User.findOne({email})){
        return res.status(400).json({message: "Email already registered"})
    }
    const setRole = role === "admin" ? "admin" : "fan"
    const hashedPassword = await bcrypt.hash(password,12)
    const newUser = new User({name , email, password : hashedPassword , role : setRole})
    await newUser.save()
    console.log("User saved Successfuly")
    const token = jwt.sign({id : newUser._id,role : newUser.role},process.env.JWT_SECRET,{expiresIn:"7d"})
    res.cookie("token",token,cookieOptions())
    res.status(201).json({token,user:{id:newUser._id,name:newUser.name,email:newUser.email,role : newUser.role},})
    }catch(err){
        console.log(err)
        res.status(500).json({message:"Signup error"})
    }
}
exports.postLogin = async (req,res,next)=>{
    try{
        const {email,password} = req.body
    const user = await User.findOne({email:email})
    if(!user){
        return res.status(401).json({message:"Invalid email or password"})
    }
    const isMatch = await bcrypt.compare(password,user.password)
    if(!isMatch){
        return res.status(401).json({message:"Invalid email or password"})
    }
    const token = jwt.sign({id : user._id,role : user.role},process.env.JWT_SECRET,{expiresIn:"7d"})
    res.cookie("token",token,cookieOptions())
    res.status(200).json({token, user : {id : user._id,name : user.name,email : user.email, role : user.role}})
    }catch(err){
        console.log(err)
        res.status(500).json({message:"Login error"})
    }
}