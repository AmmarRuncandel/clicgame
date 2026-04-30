"use client";

import { useSearchParams } from "next/navigation";
import { useWebSocket } from "../hooks/useWebSocket";

export default function PlayerPage() {
  const searchParams = useSearchParams();
  const username = searchParams.get("username")?.trim() || "Player";
  const { status, isSessionOpen, winner, errorMessage, sendMessage } = useWebSocket({
    username,
    role: "player",
  });

  const buzzDisabled = !isSessionOpen || Boolean(winner) || status !== "connected";

  const headline = winner
    ? winner === username
      ? "YOU WON!"
      : `${winner} was faster!`
    : isSessionOpen
      ? "BUZZ NOW!"
      : "Waiting for Host...";

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
      <section className="flex w-full max-w-3xl flex-col items-center gap-8 rounded-[2.25rem] border border-white/70 bg-white/75 px-6 py-10 text-center shadow-[0_24px_100px_-35px_rgba(37,99,235,0.34)] backdrop-blur-xl sm:px-10 sm:py-14">
        <div className="space-y-3">
          <p className="inline-flex rounded-full bg-sky-100 px-4 py-1 text-sm font-semibold tracking-[0.18em] text-sky-700">
            Player Screen
          </p>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {username}
          </h1>
          <p className="text-slate-600">Connection: {status}</p>
        </div>

        <button
          type="button"
          onClick={() => sendMessage({ type: "BUZZ" })}
          disabled={buzzDisabled}
          className={`relative flex h-56 w-56 items-center justify-center rounded-full px-8 text-center text-3xl font-black tracking-wide transition duration-200 sm:h-72 sm:w-72 sm:text-4xl ${
            buzzDisabled
              ? "cursor-not-allowed bg-slate-200 text-slate-500 shadow-inner"
              : "animate-pulse bg-gradient-to-br from-amber-300 via-orange-400 to-orange-500 text-white shadow-[0_24px_70px_-15px_rgba(249,115,22,0.55)] hover:-translate-y-1 hover:shadow-[0_30px_90px_-15px_rgba(249,115,22,0.7)] active:scale-[0.98]"
          }`}
        >
          <span className="absolute inset-4 rounded-full border border-white/40" />
          <span className="relative flex max-w-[10rem] flex-col items-center gap-2">
            <span className="text-4xl sm:text-5xl">BUZZ</span>
            <span className="text-sm font-semibold uppercase tracking-[0.22em] text-white/90">
              {isSessionOpen && !winner ? "Tap first" : "Locked"}
            </span>
          </span>
        </button>

        <div className="space-y-2">
          <p className={`text-2xl font-black sm:text-4xl ${winner ? "text-emerald-700" : "text-slate-900"}`}>
            {headline}
          </p>
          <p className="max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            {winner
              ? winner === username
                ? "Your reaction was the fastest in the room."
                : "The round is over. Wait for the host to reset the board."
              : isSessionOpen
                ? "The host has opened the round. Tap the buzzer immediately to lock the win."
                : "The buzzer is disabled until the host starts the next round."}
          </p>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMessage}
          </div>
        ) : null}
      </section>
    </main>
  );
}