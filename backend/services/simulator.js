const { addBall } = require("./addBall")

const outcomes = [0,0,0,1,1,1,1,2,2,4,4,6,"W"] 
exports.startSimulator = ()=>{
    const bowl = async () => {
        try {
            const pick = outcomes[Math.floor(Math.random() * outcomes.length)]
            const isWicket = pick === "W"
            await addBall("demo", isWicket ? 0 : pick, isWicket)
        } catch (error) {
            console.log(error.message)
        }
        setTimeout(bowl, 2000)
    }
    bowl()
}