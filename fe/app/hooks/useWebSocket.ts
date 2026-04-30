"use client";

import { useEffect, useRef, useState } from "react";

const WS_URL = "ws://localhost:3001/ws";

export type Role = "host" | "player";

export type Participant = {
  username: string;
  role: Role;
};

type ConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

type ClientMessage =
  | {
      type: "JOIN";
      username: string;
      role: Role;
    }
  | {
      type: "START_SESSION";
    }
  | {
      type: "BUZZ";
    }
  | {
      type: "RESET";
    };

type ServerMessage =
  | {
      type: "SESSION_STATE";
      isSessionOpen: boolean;
      winner: string | null;
      players?: Participant[];
      participants?: Participant[];
    }
  | {
      type: "PLAYERS_UPDATED";
      players?: Participant[];
      participants?: Participant[];
    }
  | {
      type: "PLAYER_JOINED";
      player: Participant;
      players?: Participant[];
      participants?: Participant[];
    }
  | {
      type: "SESSION_STARTED";
      isSessionOpen: true;
      winner: null;
    }
  | {
      type: "SESSION_RESET";
      isSessionOpen: false;
      winner: null;
    }
  | {
      type: "WINNER_ANNOUNCED";
      winner: string;
      isSessionOpen?: boolean;
    }
  | {
      type: "ERROR";
      message: string;
    };

type UseWebSocketOptions = {
  username: string;
  role: Role;
};

function extractPlayers(message: ServerMessage) {
  if ("players" in message && Array.isArray(message.players)) {
    return message.players;
  }

  if ("participants" in message && Array.isArray(message.participants)) {
    return message.participants.filter((participant) => participant.role === "player");
  }

  return null;
}

export function useWebSocket({ username, role }: UseWebSocketOptions) {
  const socketRef = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>(
    username && role ? "connecting" : "idle"
  );
  const [players, setPlayers] = useState<Participant[]>([]);
  const [isSessionOpen, setIsSessionOpen] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!username || !role) {
      return;
    }

    const socket = new WebSocket(WS_URL);
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("connected");
      socket.send(
        JSON.stringify({
          type: "JOIN",
          username,
          role,
        } satisfies ClientMessage)
      );
    };

    socket.onmessage = (event) => {
      if (typeof event.data !== "string") {
        return;
      }

      let message: ServerMessage | null = null;

      try {
        message = JSON.parse(event.data) as ServerMessage;
      } catch {
        return;
      }

      if (!message || typeof message.type !== "string") {
        return;
      }

      const nextPlayers = extractPlayers(message);
      if (nextPlayers) {
        setPlayers(nextPlayers);
      }

      switch (message.type) {
        case "SESSION_STATE":
          setIsSessionOpen(message.isSessionOpen);
          setWinner(message.winner);
          break;
        case "PLAYERS_UPDATED":
          break;
        case "PLAYER_JOINED":
          break;
        case "SESSION_STARTED":
          setIsSessionOpen(true);
          setWinner(null);
          break;
        case "SESSION_RESET":
          setIsSessionOpen(false);
          setWinner(null);
          break;
        case "WINNER_ANNOUNCED":
          setIsSessionOpen(false);
          setWinner(message.winner);
          break;
        case "ERROR":
          setErrorMessage(message.message);
          break;
        default:
          break;
      }
    };

    socket.onerror = () => {
      setStatus("error");
    };

    socket.onclose = () => {
      setStatus("disconnected");
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };

    return () => {
      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;

      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    };
  }, [username, role]);

  function sendMessage(message: ClientMessage) {
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return;
    }

    socket.send(JSON.stringify(message));
  }

  return {
    status,
    players,
    isSessionOpen,
    winner,
    errorMessage,
    sendMessage,
  };
}