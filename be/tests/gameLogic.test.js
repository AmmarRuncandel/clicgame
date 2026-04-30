const { GameLogic } = require('../src/gameLogic');

describe('GameLogic', () => {
  let game;
  const host = { id: 'host-1' };
  const playerOne = { id: 'player-1' };
  const playerTwo = { id: 'player-2' };

  beforeEach(() => {
    game = new GameLogic();
  });

  it('initial state is correct', () => {
    expect(game.getSnapshot()).toEqual({
      isSessionOpen: false,
      winner: null,
      players: [],
      participants: [],
    });
  });

  it('START_SESSION opens the session and clears any previous winner', () => {
    game.join(host, { username: 'Host', role: 'host' });
    game.join(playerOne, { username: 'Alice', role: 'player' });

    game.startSession(host);
    game.buzz(playerOne);

    expect(game.getSnapshot()).toMatchObject({
      isSessionOpen: false,
      winner: 'Alice',
    });

    game.startSession(host);

    expect(game.getSnapshot()).toMatchObject({
      isSessionOpen: true,
      winner: null,
    });
  });

  it('BUZZ only registers the first valid user as winner when the session is open', () => {
    game.join(host, { username: 'Host', role: 'host' });
    game.join(playerOne, { username: 'Alice', role: 'player' });
    game.join(playerTwo, { username: 'Bob', role: 'player' });

    game.startSession(host);
    game.buzz(playerOne);

    expect(game.getSnapshot()).toMatchObject({
      isSessionOpen: false,
      winner: 'Alice',
    });
  });

  it('subsequent BUZZ events are ignored once a winner is locked', () => {
    game.join(host, { username: 'Host', role: 'host' });
    game.join(playerOne, { username: 'Alice', role: 'player' });
    game.join(playerTwo, { username: 'Bob', role: 'player' });

    game.startSession(host);
    game.buzz(playerOne);
    game.buzz(playerTwo);

    expect(game.getSnapshot()).toMatchObject({
      isSessionOpen: false,
      winner: 'Alice',
    });
  });

  it('RESET clears the winner and closes the session', () => {
    game.join(host, { username: 'Host', role: 'host' });
    game.join(playerOne, { username: 'Alice', role: 'player' });

    game.startSession(host);
    game.buzz(playerOne);
    game.reset(host);

    expect(game.getSnapshot()).toEqual({
      isSessionOpen: false,
      winner: null,
      players: [{ username: 'Alice', role: 'player' }],
      participants: [
        { username: 'Host', role: 'host' },
        { username: 'Alice', role: 'player' },
      ],
    });
  });
});