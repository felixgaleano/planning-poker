"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createRoomCode } from "@/lib/room";

export default function HomePage() {
  const router = useRouter();
  const [roomInput, setRoomInput] = useState("");

  function handleCreateRoom() {
    router.push(`/${createRoomCode()}`);
  }

  function handleJoinRoom() {
    if (roomInput.trim().length !== 5) {
      return;
    }

    router.push(`/${roomInput.trim()}`);
  }

  return (
    <main className="mx-auto w-[min(1180px,calc(100%-2rem))] px-0 py-8 pb-16">
      <section className="grid min-h-[calc(100vh-6rem)] content-center gap-6 rounded-[32px] border border-stone-900/8 bg-[rgba(255,252,247,0.88)] p-8 shadow-[0_20px_60px_rgba(81,56,21,0.12)] backdrop-blur-xl">
        <h1 className="max-w-[10ch] text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.95] font-bold tracking-[0.08em]">PLANNING POKER</h1>
        <p className="max-w-[58ch] text-[1.06rem] leading-7 text-stone-500">
          Create a room, share the link, and run estimation rounds with synchronized
          joins, votes, reveals, resets, and story changes.
        </p>

        <div className="grid max-w-[520px] gap-4">
          <button
            type="button"
            className="rounded-[18px] bg-orange-600 px-5 py-4 text-lg text-white shadow-[0_12px_30px_rgba(204,90,44,0.22)] transition hover:-translate-y-px"
            onClick={handleCreateRoom}
          >
            Create room
          </button>

          <div className="grid gap-2">
            <label className="grid gap-2">
              <span className="text-sm text-stone-500">Join existing room</span>
              <input
                className="w-full rounded-[18px] border border-stone-900/12 bg-white/70 px-4 py-[0.95rem] text-stone-900 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
                maxLength={5}
                value={roomInput}
                onChange={(event) => setRoomInput(event.target.value)}
                placeholder="Ab3Xq"
              />
            </label>
            <button
              type="button"
              className="rounded-[18px] bg-orange-600/14 px-5 py-3 text-orange-800 transition hover:-translate-y-px"
              onClick={handleJoinRoom}
            >
              Join room
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
