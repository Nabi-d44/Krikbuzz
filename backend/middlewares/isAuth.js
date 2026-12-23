const jwt = require("jsonwebtoken")

exports.isAuth = async (req,res,next)=>{
    try {
        const authHeader = req.headers.authorization
        const token = authHeader && authHeader.startsWith("Bearer ")? authHeader.split(" ")[1]
        : req.cookies?.token;
        if(!token){
            return res.status(401).json({message:"token is not found"})
        }
        const verifyToken = jwt.verify(token,process.env.JWT_SECRET)
        req.userId = verifyToken.id
        req.role = verifyToken.role
        next()
    } catch (error) {
        return res.status(401).json({message:`isAuth error ${error.message}`})
    }
}

exports.isAdmin = (req,res,next)=>{
    if (req.role !== "admin"){
        return res.status(403).json({message : "Admin access required"})
    }
    next()
}