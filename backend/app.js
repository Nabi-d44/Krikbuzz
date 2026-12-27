require("dotenv").config();
const cookieParser = require("cookie-parser");
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors");
const authRouter = require("./src/routes/authRoutes");
const { seedDemo } = require("./src/config/seedDemo");
const matchesRouter = require("./src/routes/matchesRoutes");
const http = require("http");
const { initWs } = require("./src/services/wsHub");
const { startSimulator } = require("./src/services/simulator");


const app = express()
const server = http.createServer(app)
initWs(server)

app.use(cors({
    origin:["http://localhost:5173","https://krikbuzz-3gxc.onrender.com"],
    credentials:true
}))
app.use(express.json())
app.use(cookieParser())

app.get("/api/health",(req,res)=>{
    res.status(200).json({status: "ok"})
})
app.use("/api/auth",authRouter)
app.use("/api/matches",matchesRouter)

const port = process.env.PORT

mongoose.connect(process.env.MONGODB_URI).then(async ()=>{
    console.log("Connected to DB")
    await seedDemo()
    server.listen(port,()=>{
    console.log(`SERVER running on address http://localhost:${port}`)
    startSimulator()
})
}).catch((err)=>{
    console.log("Error while connecting to MongoDB",err)
})
