const WebSocket = require("ws")

const API_URL = "https://krikbuzz-backend-ym9v.onrender.com"

const WS_URL = "wss://krikbuzz-backend-ym9v.onrender.com"

const sleep = (ms) => new Promise(resolve =>
    setTimeout(resolve, ms)
)

const getMatch = async () => {
    const res = await fetch(`${API_URL}/api/matches/demo`)

    if(!res.ok){
        throw new Error("Could not fetch match")
    }

    return res.json()
}

const testReconnect = async () => {

    const match = await getMatch()

    let lastSeq = match.lastSeq

    console.log("Last received sequence:", lastSeq)

    console.log("Simulating 12 seconds offline...")

    await sleep(12000)

    const latestMatch = await getMatch()

    const targetSeq = latestMatch.lastSeq

    const expected = targetSeq - lastSeq

    console.log("Current sequence:", targetSeq)
    console.log("Expected missed balls:", expected)

    if(expected <= 0){
        throw new Error("No new balls generated during test")
    }

    const ws = new WebSocket(
        `${WS_URL}/ws?matchId=demo&since=${lastSeq}`
    )

    let received = 0

    const timeout = setTimeout(() => {
        console.log("TEST FAILED: Replay timeout")
        process.exitCode = 1
        ws.terminate()
    }, 15000)

    ws.on("open", () => {
        console.log("Reconnected successfully")
    })

    ws.on("message", raw => {

        const message = JSON.parse(raw.toString())

        if(message.type !== "ball") return

        if(message.seq !== lastSeq + 1){
            console.log("TEST FAILED: Incorrect sequence")
            console.log("Expected:", lastSeq + 1)
            console.log("Received:", message.seq)

            clearTimeout(timeout)
            process.exitCode = 1
            ws.close()
            return
        }

        lastSeq = message.seq

        if(message.seq <= targetSeq){
            received++
            console.log("Replayed ball:", message.seq)
        }else{
            console.log("Next delivery:", message.seq)
            console.log("Expected replay:", expected)
            console.log("Actual replay:", received)

            if(received === expected){
                console.log("RECONNECTION TEST PASSED")
            }else{
                console.log("RECONNECTION TEST FAILED")
                process.exitCode = 1
            }

            clearTimeout(timeout)
            ws.close()
        }
    })

    ws.on("error", error => {
        console.error(error.message)
        clearTimeout(timeout)
        process.exitCode = 1
    })
}

testReconnect().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})