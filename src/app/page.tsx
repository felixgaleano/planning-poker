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
    <main className="landing-shell">
      <section className="landing-panel">
        <h1>PLANNING POKER</h1>
        <p className="hero-copy">
          Create a room, share the link, and run estimation rounds with synchronized
          joins, votes, reveals, resets, and story changes.
        </p>

        <div className="landing-actions">
          <button type="button" className="primary-button large-button" onClick={handleCreateRoom}>
            Create room
          </button>

          <div className="join-box">
            <label className="field">
              <span>Join existing room</span>
              <input
                maxLength={5}
                value={roomInput}
                onChange={(event) => setRoomInput(event.target.value)}
                placeholder="Ab3Xq"
              />
            </label>
            <button type="button" className="secondary-button" onClick={handleJoinRoom}>
              Join room
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
