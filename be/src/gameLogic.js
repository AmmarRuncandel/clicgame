class GameLogic {
  constructor() {
    this.clients = new Map();
    this.isSessionOpen = false;
    this.winner = null;
  }

  getPlayers() {
    return Array.from(this.clients.values())
      .filter((client) => client.role === 'player')
      .map((client) => ({
        username: client.username,
        role: client.role,
      }));
  }

  getParticipants() {
    return Array.from(this.clients.values()).map((client) => ({
      username: client.username,
      role: client.role,
    }));
  }

  getSnapshot() {
    return {
      isSessionOpen: this.isSessionOpen,
      winner: this.winner,
      players: this.getPlayers(),
      participants: this.getParticipants(),
    };
  }

  getClient(clientKey) {
    return this.clients.get(clientKey) || null;
  }

  join(clientKey, payload) {
    const username = typeof payload?.username === 'string' ? payload.username.trim() : '';
    const role = payload?.role === 'host' || payload?.role === 'player' ? payload.role : '';

    if (!username || !role) {
      return {
        ok: false,
        error: {
          type: 'ERROR',
          message: 'JOIN requires a username and role.',
        },
        snapshot: this.getSnapshot(),
      };
    }

    this.clients.set(clientKey, {
      username,
      role,
    });

    return {
      ok: true,
      event: {
        type: 'PLAYER_JOINED',
        player: { username, role },
      },
      snapshot: this.getSnapshot(),
    };
  }

  startSession(clientKey) {
    const client = this.getClient(clientKey);

    if (!client || client.role !== 'host') {
      return {
        ok: false,
        snapshot: this.getSnapshot(),
      };
    }

    this.isSessionOpen = true;
    this.winner = null;

    return {
      ok: true,
      event: {
        type: 'SESSION_STARTED',
      },
      snapshot: this.getSnapshot(),
    };
  }

  buzz(clientKey) {
    const client = this.getClient(clientKey);

    if (!client || client.role !== 'player') {
      return {
        ok: false,
        snapshot: this.getSnapshot(),
      };
    }

    if (!this.isSessionOpen || this.winner) {
      return {
        ok: true,
        event: null,
        snapshot: this.getSnapshot(),
      };
    }

    this.winner = client.username;
    this.isSessionOpen = false;

    return {
      ok: true,
      event: {
        type: 'WINNER_ANNOUNCED',
        winner: this.winner,
      },
      snapshot: this.getSnapshot(),
    };
  }

  reset(clientKey) {
    const client = this.getClient(clientKey);

    if (!client || client.role !== 'host') {
      return {
        ok: false,
        snapshot: this.getSnapshot(),
      };
    }

    this.isSessionOpen = false;
    this.winner = null;

    return {
      ok: true,
      event: {
        type: 'SESSION_RESET',
      },
      snapshot: this.getSnapshot(),
    };
  }

  disconnect(clientKey) {
    if (!this.clients.has(clientKey)) {
      return {
        ok: false,
        snapshot: this.getSnapshot(),
      };
    }

    this.clients.delete(clientKey);

    return {
      ok: true,
      event: {
        type: 'PLAYERS_UPDATED',
      },
      snapshot: this.getSnapshot(),
    };
  }
}

module.exports = {
  GameLogic,
};