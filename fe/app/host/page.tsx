"use client";

import { useSearchParams } from "next/navigation";
import { useWebSocket } from "../hooks/useWebSocket";

export default function HostPage() {
  const searchParams = useSearchParams();
  const username = searchParams.get("username")?.trim() || "Host";
  const { status, players, winner, isSessionOpen, errorMessage, sendMessage } = useWebSocket({
    username,
    role: "host",
  });

  const playerCount = players.length;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_24px_90px_-35px_rgba(37,99,235,0.35)] backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <p className="inline-flex rounded-full bg-violet-100 px-4 py-1 text-sm font-semibold text-violet-700">
                Game Master Dashboard
              </p>
              <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Welcome back, {username}.
              </h1>
              <p className="max-w-2xl text-slate-600">
                Launch a round, watch the live player list, and lock in the first buzzer hit.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px]">
              <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Connection
                </p>
                <p className="mt-2 text-lg font-bold text-slate-950">{status}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Players
                </p>
                <p className="mt-2 text-lg font-bold text-slate-950">{playerCount}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Round
                </p>
                <p className="mt-2 text-lg font-bold text-slate-950">
                  {isSessionOpen ? "OPEN" : "LOCKED"}
                </p>
              </div>
            </div>
          </div>

          {winner ? (
            <div className="mt-6 rounded-[1.75rem] border border-emerald-200 bg-emerald-50 px-6 py-5 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-700">
                Winner announced
              </p>
              <p className="mt-2 text-3xl font-black tracking-tight text-emerald-900 sm:text-5xl">
                WINNER: {winner}
              </p>
            </div>
          ) : (
            <div className="mt-6 rounded-[1.75rem] border border-dashed border-violet-200 bg-violet-50 px-6 py-5 text-violet-900">
              <p className="text-lg font-semibold">Waiting for the next buzzer race.</p>
            </div>
          )}

          {errorMessage ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {errorMessage}
            </div>
          ) : null}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_24px_90px_-35px_rgba(37,99,235,0.28)] backdrop-blur-xl sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-950">Connected Players</h2>
                <p className="mt-1 text-slate-600">Everyone listed here can hit the buzzer.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
                {playerCount} online
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {players.length ? (
                players.map((player) => (
                  <article
                    key={player.username}
                    className="rounded-[1.4rem] bg-gradient-to-br from-slate-50 to-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Player
                    </p>
                    <p className="mt-2 text-2xl font-black text-slate-950">{player.username}</p>
                    <p className="mt-4 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Ready to buzz
                    </p>
                  </article>
                ))
              ) : (
                <div className="col-span-full rounded-[1.4rem] border border-dashed border-slate-200 bg-slate-50/80 p-8 text-center text-slate-500">
                  No players have joined yet.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_24px_90px_-35px_rgba(37,99,235,0.28)] backdrop-blur-xl sm:p-8">
            <h2 className="text-2xl font-black text-slate-950">Round Controls</h2>
            <p className="mt-2 text-slate-600">Kick off a round or clear the board for the next one.</p>

            <div className="mt-6 space-y-4">
              <button
                type="button"
                onClick={() => sendMessage({ type: "START_SESSION" })}
                className="w-full rounded-[1.4rem] bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-5 text-2xl font-black tracking-wide text-white shadow-lg shadow-amber-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-300 active:scale-[0.99]"
              >
                START ROUND
              </button>

              <button
                type="button"
                onClick={() => sendMessage({ type: "RESET" })}
                className="w-full rounded-[1.4rem] bg-gradient-to-r from-slate-800 to-slate-900 px-5 py-4 text-lg font-bold text-white shadow-lg shadow-slate-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99]"
              >
                RESET
              </button>
            </div>

            <div className="mt-6 rounded-[1.4rem] bg-violet-50 p-4 text-sm leading-6 text-violet-900 ring-1 ring-violet-100">
              When the first player buzzes, the server locks the round immediately and announces the
              winner to every connected client.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}