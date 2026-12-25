const crypto = require("node:crypto");

const MAX_PLAYERS = 6;
const rooms = new Map();

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = Array.from({ length: 5 }, () =>
      alphabet[crypto.randomInt(alphabet.length)]
    ).join("");
  } while (rooms.has(code));
  return code;
}

function cleanName(value) {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ").slice(0, 18);
  return name.length ? name : null;
}

function createRoom(socketId, rawName) {
  const name = cleanName(rawName);
  if (!name) return { error: "Enter a display name first." };

  const code = makeCode();
  const room = {
    code,
    players: new Map([[socketId, { id: socketId, name, ready: false }]]),
    messages: []
  };
  rooms.set(code, room);
  return { room };
}

function joinRoom(codeInput, socketId, rawName) {
  const code = typeof codeInput === "string" ? codeInput.trim().toUpperCase() : "";
  const room = rooms.get(code);
  if (!room) return { error: "Room not found. Check the code and try again." };

  const name = cleanName(rawName);
  if (!name) return { error: "Enter a display name first." };
  if (room.players.size >= MAX_PLAYERS) return { error: "This room is full." };

  room.players.set(socketId, { id: socketId, name, ready: false });
  return { room };
}

function setReady(room, socketId, ready) {
  const player = room.players.get(socketId);
  if (!player) return false;
  player.ready = Boolean(ready);
  return true;
}

function removePlayer(socketId) {
  for (const [code, room] of rooms) {
    if (!room.players.has(socketId)) continue;
    room.players.delete(socketId);
    if (room.players.size === 0) rooms.delete(code);
    return room;
  }
  return null;
}

function getRoomForPlayer(socketId) {
  for (const room of rooms.values()) {
    if (room.players.has(socketId)) return room;
  }
  return null;
}

module.exports = {
  MAX_PLAYERS,
  createRoom,
  joinRoom,
  setReady,
  removePlayer,
  getRoomForPlayer
};
