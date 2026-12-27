const WebSocket = require("ws")

const TOTAL_CLIENTS = 50

const API_URL = "https://krikbuzz-backend-ym9v.onrender.com"

const WS_URL = "wss://krikbuzz-backend-ym9v.onrender.com"

const clients = []
const deliveries = new Map()

let connected = 0
let duplicates = 0
let missing = 0
let measuring = false

const startTest = async () => {

    const response = await fetch(
        `${API_URL}/api/matches/demo`
    )

    const match = await response.json()

    const since = match.lastSeq

    console.log("Starting sequence:", since)

    for(let i = 0; i < TOTAL_CLIENTS; i++){

        const ws = new WebSocket(
            `${WS_URL}/ws?matchId=demo&since=${since}`
        )

        clients.push(ws)

        let lastSeq = since

        ws.on("open", () => {
            connected++

            if(connected === TOTAL_CLIENTS){
                console.log("All 50 clients connected")
            }
        })

        ws.on("message", raw => {
            const message = JSON.parse(raw.toString())

            if(message.type !== "ball") return

            if(message.seq <= lastSeq){
                duplicates++
                return
            }

            if(message.seq > lastSeq + 1){
                missing += message.seq - lastSeq - 1
            }

            lastSeq = message.seq

            if(!measuring) return

            const now = Date.now()

            if(!deliveries.has(message.seq)){
                deliveries.set(message.seq, {
                    clients: new Set(),
                    first: now,
                    last: now,
                    createdAt: new Date(message.createdAt).getTime()
                })
            }

            const delivery = deliveries.get(message.seq)

            delivery.clients.add(i)
            delivery.last = now
        })

        ws.on("error", error => {
            console.log(`Client ${i}:`, error.message)
        })

        ws.on("close", () => {
            console.log(`Client ${i} disconnected`)
        })
    }

    setTimeout(() => {
        if(connected !== TOTAL_CLIENTS){
            console.log("Not all clients connected in time")
            clients.forEach(ws => ws.terminate())
            return
        }

        measuring = true

        console.log("Measuring deliveries for 30 seconds...")

        setTimeout(() => {
            measuring = false

            console.log("\n----- TEST RESULTS -----")

            for(const [seq, delivery] of deliveries){

                const spread = delivery.last - delivery.first

                const latency =
                    delivery.last - delivery.createdAt

                console.log({
                    seq,
                    receivedBy: delivery.clients.size,
                    deliverySpread: `${spread}ms`,
                    estimatedLatency: `${latency}ms`
                })
            }

            console.log("Connected clients:", connected)
            console.log("Duplicates:", duplicates)
            console.log("Missing balls:", missing)

            clients.forEach(ws => ws.close())

        }, 30000)

    }, 15000)
}

startTest().catch(console.error)