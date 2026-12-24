const { WebSocketServer } = require("ws");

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
    
  });
};
