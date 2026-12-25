# Poker — Multiplayer Room Starter

A small, self-hostable starting point for a browser-based multiplayer card-game project.

This repository currently provides the **web app shell and realtime room infrastructure**: create a room, join with a room code, see who is connected, mark yourself ready, and exchange room chat messages. It is intentionally a lobby/scaffold rather than a playable Texas Hold'em implementation.

## Current status

- [x] Browser lobby
- [x] Create and join rooms
- [x] Room codes and shareable invite links
- [x] Up to 6 participants per room
- [x] Ready status
- [x] Room chat
- [x] Disconnect handling and basic input validation
- [ ] Persistent accounts or database
- [ ] Production deployment configuration
- [ ] Automated tests

> **No wagering:** this starter has no betting, chips, buy-ins, cash prizes, or wagering mechanics. Keep any future card-game rules non-wagering.

## Tech stack

- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Node.js, Express
- **Realtime transport:** Socket.IO

## Project structure

```text
poker/
├── backend/
│   ├── game.js       # Shared room-state helpers
│   ├── rooms.js      # In-memory room management
│   └── server.js     # Express + Socket.IO server
├── frontend/
│   ├── app.js        # Lobby UI and interactions
│   ├── index.html    # App entry point
│   ├── socket.js     # Socket.IO client connection
│   └── style.css     # Responsive styling
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js 20 or newer
- npm

Check your versions:

```bash
node --version
npm --version
```

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/StrPowKno/poker.git
   cd poker
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000).

Open the same address in another browser window or on another device on the same network to test room joining. For another device, use the host computer's LAN IP address instead of `localhost`.

## How to use the lobby

1. Enter a display name.
2. Select **Create room**, or enter an existing room code and select **Join room**.
3. Share the room code or invite URL with other participants.
4. Participants can toggle their ready status and use the room chat.

An invite URL pre-fills the room code; the recipient still presses **Join room**. Rooms are held in server memory. Restarting the server clears every room. A room is also removed when its final participant disconnects.

## Configuration

The server listens on port `3000` by default. Set `PORT` to change it:

```bash
PORT=4000 npm start
```

## Realtime events

The browser and server communicate using Socket.IO. The main client-to-server events are:

| Event | Purpose |
| --- | --- |
| `room:create` | Create a new room |
| `room:join` | Join an existing room |
| `room:ready` | Update the current participant's ready status |
| `chat:send` | Send a message to the room |

The server emits `room:state`, `room:joined` (via the acknowledgement response), `room:error` (reserved for future use), and `chat:message` to keep clients synchronized.

## Important limitations

This is a development starter, not a production-ready public service. Before deploying it publicly, add rate limiting, stronger abuse controls, persistent storage if needed, structured logging, monitoring, and automated tests. The in-memory room map is suitable for local development and a single server process only.

Do not put secrets in frontend files or commit private credentials.

## License

No license has been selected yet. Until one is added, normal copyright restrictions apply.
