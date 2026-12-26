const { WebSocketServer } = require("ws");
const Ball = require("../models/Ball");

const rooms = new Map(); //to store fans for each matchId

function toMessage(ball) {
  const message = { ...ball, type: "ball" };
  return JSON.stringify(message); //turning object into string bcz ws cant send objs
}
//called by server file
exports.initWs = (server) => {
  // accept WebSocket connections at /ws
  const wss = new WebSocketServer({ server, path: "/ws" });
  wss.on("connection", async (ws, req) => {
    // read the part after ? in the address
    const params = new URL(req.url, "http://localhost").searchParams;
    // which match they want
    const matchId = params.get("matchId");
    // last ball they have (0 if not given)
    let last = Number(params.get("since")) || 0;
    // no match given, so hang up
    if (!matchId) return ws.close();
    ws.queue = [];
    if (!rooms.has(matchId)) {
      rooms.set(matchId, new Set());
    }
    rooms.get(matchId).add(ws);
    ws.on("close", () => rooms.get(matchId).delete(ws));
    try {
      //when we do read-only we use lean().returns a plain lighter,faster js obj
      const missed = await Ball.find({ matchId, seq: { $gt: last } }).sort({ seq: 1 }).lean();
      for (const ball of missed) {
        ws.send(toMessage(ball));
        last = ball.seq;
      }
      // send waiting balls not already sent
      for (const ball of ws.queue) {
        if (ball.seq > last) ws.send(toMessage(ball));
      }
      // caught up: no more waiting area
      ws.queue = null;
    } catch (error) {
      console.log(error);
      ws.close();
    }
  });
};
exports.broadcast = (ball) => {
  for (const ws of rooms.get(ball.matchId) || []) {
    if (ws.queue) ws.queue.push(ball);
    else if (ws.readyState === 1) ws.send(toMessage(ball));
  }
};

exports.broadcastEvent = (matchId,type,data) =>{
  const message = JSON.stringify({type,data})
  for(const ws of rooms.get(matchId) || []){
    if(ws.readyState === 1){
      ws.send(message)
    }
  }
}