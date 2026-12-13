const { WebSocketServer } = require('ws');
const logger = require('./logger');

let wss = null;

function initWebSocket(server) {
  wss = new WebSocketServer({ server });
  wss.on('connection', (ws) => {
    logger.info('WebSocket client connected');
    ws.send(JSON.stringify({ event: 'connected', message: 'WebSocket ready' }));
  });
  return wss;
}

function broadcast(event, payload) {
  if (!wss) return;
  const msg = JSON.stringify({ event, payload, timestamp: new Date().toISOString() });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(msg);
    }
  });
}

module.exports = { initWebSocket, broadcast };
