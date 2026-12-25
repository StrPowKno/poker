// Shared, non-wagering room-state helpers.
function publicRoomState(room) {
  return {
    code: room.code,
    players: [...room.players.values()].map((player) => ({
      id: player.id,
      name: player.name,
      ready: player.ready
    }))
  };
}

module.exports = { publicRoomState };
