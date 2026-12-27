const { addBall } = require("./addBall")

const outcomes = [0,0,0,1,1,1,1,2,2,4,4,6,"W","WD","NB"] 
exports.startSimulator = ()=>{
    const bowl = async () => {
        try {
            const pick = outcomes[Math.floor(Math.random() * outcomes.length)]
            const isWicket = pick === "W"
            const extraType = pick === "WD" || pick === "NB" ?pick : null 
            const runs = isWicket ? 0 : extraType ? 1 : pick
            await addBall("demo", runs, isWicket, extraType)
        } catch (error) {
            console.log(error.message)
        }
        setTimeout(bowl, 2000)
    }
    bowl()
}