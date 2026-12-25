const path = require("node:path");
const http = require("node:http");
const express = require("express");
const { Server } = require("socket.io");
const {
  createRoom,
  joinRoom,
  setReady,
  removePlayer,
  getRoomForPlayer
} = require("./rooms");
const { publicRoomState } = require("./game");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = Number(process.env.PORT) || 3000;
const frontendPath = path.join(__dirname, "..", "frontend");

app.use(express.static(frontendPath));
app.get("/health", (_req, res) => res.json({ ok: true }));

function publishRoom(room) {
  io.to(room.code).emit("room:state", publicRoomState(room));
}

io.on("connection", (socket) => {
  socket.on("room:create", (payload = {}, acknowledge = () => {}) => {
    const result = createRoom(socket.id, payload.name);
    if (result.error) return acknowledge({ ok: false, error: result.error });

    const { room } = result;
    socket.join(room.code);
    acknowledge({ ok: true, code: room.code, state: publicRoomState(room) });
    publishRoom(room);
  });

  socket.on("room:join", (payload = {}, acknowledge = () => {}) => {
    const result = joinRoom(payload.code, socket.id, payload.name);
    if (result.error) return acknowledge({ ok: false, error: result.error });

    const { room } = result;
    socket.join(room.code);
    acknowledge({ ok: true, code: room.code, state: publicRoomState(room) });
    publishRoom(room);
    io.to(room.code).emit("chat:message", {
      system: true,
      text: `${room.players.get(socket.id).name} joined the room.`
    });
  });

  socket.on("room:ready", (payload = {}) => {
    const room = getRoomForPlayer(socket.id);
    if (!room) return;
    setReady(room, socket.id, payload.ready);
    publishRoom(room);
  });

  socket.on("chat:send", (payload = {}) => {
    const room = getRoomForPlayer(socket.id);
    if (!room || typeof payload.text !== "string") return;

    const text = payload.text.trim().slice(0, 300);
    if (!text) return;

    const player = room.players.get(socket.id);
    io.to(room.code).emit("chat:message", {
      name: player.name,
      text,
      timestamp: Date.now()
    });
  });

  socket.on("disconnect", () => {
    const room = removePlayer(socket.id);
    if (room) publishRoom(room);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Lobby server listening on http://localhost:${PORT}`);
});
