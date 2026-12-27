import { useState, useRef } from "react"

export const addBallToFeed = (previousBalls,ball)=>{
    return [ball,...previousBalls].slice(0,100)
}

export const updateCommentary = (balls,data)=>{
    return balls.map(ball => ball.seq === data.seq ? {...ball,commentary : data.commentary} : ball)
}

const useBallFeed = () => {

    const [match, setMatch] = useState(null)
    const [balls, setBalls] = useState([])
    const [loading, setLoading] = useState(true)

    const lastSeq = useRef(0)

    return {match,setMatch,balls,setBalls,loading,setLoading,lastSeq}
}

export default useBallFeed