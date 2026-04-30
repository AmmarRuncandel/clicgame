"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("");

  function enter(role: "host" | "player") {
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      return;
    }

    router.push(`/${role}?username=${encodeURIComponent(trimmedUsername)}`);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 opacity-80">
        <div className="absolute left-8 top-10 h-28 w-28 rounded-full bg-violet-300/40 blur-3xl" />
        <div className="absolute right-8 top-20 h-32 w-32 rounded-full bg-sky-300/40 blur-3xl" />
        <div className="absolute bottom-12 left-1/2 h-28 w-28 -translate-x-1/2 rounded-full bg-amber-200/50 blur-3xl" />
      </div>

      <section className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_30px_100px_-30px_rgba(37,99,235,0.35)] backdrop-blur-xl sm:p-10">
        <div className="mb-8 space-y-3 text-center">
          <p className="inline-flex rounded-full bg-violet-100 px-4 py-1 text-sm font-semibold tracking-wide text-violet-700">
            Live Quiz Buzzer
          </p>
          <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
            Split second. One winner.
          </h1>
          <p className="mx-auto max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Enter your name, choose your role, and jump into a playful buzzer game with a
            clean host dashboard and a giant player buzzer.
          </p>
        </div>

        <div className="grid gap-4 rounded-[1.75rem] bg-slate-50/90 p-4 shadow-inner ring-1 ring-slate-200/70 sm:p-6">
          <label className="space-y-2">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Username
            </span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Your name here"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-lg font-medium text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-200"
            />
          </label>

          <div className="grid gap-4 pt-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => enter('host')}
              disabled={!username.trim()}
              className="group rounded-[1.4rem] bg-gradient-to-r from-violet-600 to-sky-600 px-6 py-5 text-left text-white shadow-lg shadow-violet-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="block text-sm font-semibold uppercase tracking-[0.22em] text-violet-100">
                Control Room
              </span>
              <span className="mt-2 block text-2xl font-black">Enter as Host</span>
              <span className="mt-2 block text-sm text-violet-50/90">
                Manage rounds, watch players, and reveal the winner.
              </span>
            </button>

            <button
              type="button"
              onClick={() => enter('player')}
              disabled={!username.trim()}
              className="group rounded-[1.4rem] bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-5 text-left text-white shadow-lg shadow-amber-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="block text-sm font-semibold uppercase tracking-[0.22em] text-amber-50">
                Buzzer Lane
              </span>
              <span className="mt-2 block text-2xl font-black">Enter as Player</span>
              <span className="mt-2 block text-sm text-amber-50/95">
                Wait for the round, then smash the buzzer first.
              </span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
