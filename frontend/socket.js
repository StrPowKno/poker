export const socket = window.io({
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 8,
  timeout: 10000
});
