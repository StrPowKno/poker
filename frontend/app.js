import { socket } from "./socket.js";

const $ = (selector) => document.querySelector(selector);
const setup = $("#setup");
const roomPanel = $("#room");
const notice = $("#notice");
const roomNotice = $("#room-notice");

let currentCode = null;
let isReady = false;

function displayNotice(element, message) {
  element.textContent = message || "";
}

function getName() {
  return $("#name").value.trim();
}

function request(event, payload) {
  return new Promise((resolve) => {
    socket.timeout(8000).emit(event, payload, (error, response) => {
      if (error) return resolve({ ok: false, error: "Server did not respond. Try again." });
      resolve(response || { ok: false, error: "Unexpected server response." });
    });
  });
}

function enterRoom(code, state) {
  currentCode = code;
  isReady = false;
  setup.classList.add("hidden");
  roomPanel.classList.remove("hidden");
  $("#room-title").textContent = code;
  renderRoom(state);
  displayNotice(roomNotice, "");
}

function renderRoom(state) {
  if (!state || state.code !== currentCode) return;
  const players = $("#players");
  players.replaceChildren();

  for (const player of state.players) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const badge = document.createElement("span");
    name.textContent = player.name + (player.id === socket.id ? " (you)" : "");
    badge.className = player.ready ? "player-ready" : "player-waiting";
    badge.textContent = player.ready ? "READY" : "NOT READY";
    item.append(name, badge);
    players.append(item);
  }
  $("#player-count").textContent = `${state.players.length} / 6`;
  const me = state.players.find((player) => player.id === socket.id);
  isReady = Boolean(me?.ready);
  $("#ready").textContent = isReady ? "Cancel ready" : "Mark me ready";
  $("#ready").classList.toggle("is-ready", isReady);
}

function addMessage(message) {
  const line = document.createElement("p");
  line.className = message.system ? "system-message" : "chat-message";
  if (message.system) {
    line.textContent = message.text;
  } else {
    const author = document.createElement("strong");
    author.textContent = `${message.name}: `;
    const body = document.createElement("span");
    body.textContent = message.text;
    line.append(author, body);
  }
  const messages = $("#messages");
  messages.append(line);
  messages.scrollTop = messages.scrollHeight;
}

$("#create").addEventListener("click", async () => {
  displayNotice(notice, "");
  const result = await request("room:create", { name: getName() });
  if (!result.ok) return displayNotice(notice, result.error);
  enterRoom(result.code, result.state);
  history.replaceState(null, "", `/?room=${encodeURIComponent(result.code)}`);
});

$("#join").addEventListener("click", async () => {
  displayNotice(notice, "");
  const code = $("#room-code").value.trim().toUpperCase();
  const result = await request("room:join", { name: getName(), code });
  if (!result.ok) return displayNotice(notice, result.error);
  enterRoom(result.code, result.state);
  history.replaceState(null, "", `/?room=${encodeURIComponent(result.code)}`);
});

$("#ready").addEventListener("click", () => {
  isReady = !isReady;
  socket.emit("room:ready", { ready: isReady });
});

$("#copy").addEventListener("click", async () => {
  const invite = new URL("/", window.location.origin);
  invite.searchParams.set("room", currentCode);
  try {
    await navigator.clipboard.writeText(invite.toString());
    displayNotice(roomNotice, "Invite link copied.");
  } catch {
    displayNotice(roomNotice, `Room code: ${currentCode}`);
  }
});

$("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#chat-input");
  const text = input.value.trim();
  if (!text) return;
  socket.emit("chat:send", { text });
  input.value = "";
});

socket.on("room:state", renderRoom);
socket.on("chat:message", addMessage);
socket.on("connect_error", () => displayNotice(notice, "Connection problem. Retrying…"));

const params = new URLSearchParams(window.location.search);
const inviteCode = params.get("room");
if (inviteCode) $("#room-code").value = inviteCode.toUpperCase();
