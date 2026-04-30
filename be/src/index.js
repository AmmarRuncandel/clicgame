const { Hono } = require('hono');
const { serve } = require('@hono/node-server');
const { createNodeWebSocket } = require('@hono/node-ws');
const { GameLogic } = require('./gameLogic');

const PORT = Number(process.env.PORT || 3001);

const app = new Hono();
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({
  app,
  baseUrl: `http://localhost:${PORT}`,
});

const game = new GameLogic();

function send(ws, message) {
  if (ws.readyState !== 1) {
    return;
  }

  ws.send(JSON.stringify(message));
}

function broadcast(message) {
  for (const ws of game.clients.keys()) {
    send(ws, message);
  }
}

function sendCurrentState(ws) {
  send(ws, {
    type: 'SESSION_STATE',
    ...game.getSnapshot(),
  });
}

function handleJoin(ws, payload) {
  const result = game.join(ws, payload);

  if (!result.ok) {
    send(ws, {
      ...result.error,
    });

    ws.close(1008, 'Invalid JOIN payload');
    return;
  }

  sendCurrentState(ws);

  broadcast({
    ...result.event,
    ...result.snapshot,
  });
}

function handleStartSession(ws) {
  const result = game.startSession(ws);

  if (!result.ok) {
    return;
  }

  broadcast({
    ...result.event,
    ...result.snapshot,
  });
}

function handleBuzz(ws) {
  const result = game.buzz(ws);

  if (!result.ok) {
    return;
  }

  if (!result.event) {
    sendCurrentState(ws);
    return;
  }

  broadcast({
    ...result.event,
    ...result.snapshot,
  });
}

function handleReset(ws) {
  const result = game.reset(ws);

  if (!result.ok) {
    return;
  }

  broadcast({
    ...result.event,
    ...result.snapshot,
  });
}

function handleDisconnect(ws) {
  const result = game.disconnect(ws);

  if (!result.ok) {
    return;
  }

  broadcast({
    ...result.event,
    ...result.snapshot,
  });
}

function parseMessage(data) {
  if (typeof data !== 'string') {
    return null;
  }

  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

app.get(
  '/ws',
  upgradeWebSocket(() => ({
    onMessage(event, ws) {
      const socket = ws.raw;
      if (!socket) {
        return;
      }

      const message = parseMessage(event.data);
      if (!message || typeof message.type !== 'string') {
        return;
      }

      switch (message.type) {
        case 'JOIN':
          handleJoin(socket, message);
          break;
        case 'START_SESSION':
          handleStartSession(socket);
          break;
        case 'BUZZ':
          handleBuzz(socket);
          break;
        case 'RESET':
          handleReset(socket);
          break;
        default:
          break;
      }
    },
    onClose(_event, ws) {
      const socket = ws.raw;
      if (!socket) {
        return;
      }

      handleDisconnect(socket);
    },
    onError(event) {
      console.error('WebSocket error:', event);
    },
  }))
);

const server = serve({
  fetch: app.fetch,
  port: PORT,
});

injectWebSocket(server);

console.log(`Live Quiz Buzzer backend running on http://localhost:${PORT}`);