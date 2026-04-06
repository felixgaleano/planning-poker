"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useI18n } from "@/components/I18nProvider";
import { createRoomCode } from "@/lib/room";

const panelClass =
  "grid min-h-[calc(100vh-8rem)] content-center gap-6 rounded-[32px] border border-[var(--border-soft)] bg-[var(--surface-panel)] p-8 shadow-[var(--shadow-panel)] backdrop-blur-xl";
const primaryButtonClass =
  "rounded-[18px] bg-[var(--accent)] px-5 py-4 text-lg text-white shadow-[var(--shadow-button)] transition hover:-translate-y-px hover:bg-[var(--accent-hover)]";
const inputClass =
  "w-full rounded-[18px] border border-[var(--border-strong)] bg-[var(--surface-input)] px-4 py-[0.95rem] text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-ring)]";
const secondaryButtonClass =
  "rounded-[18px] bg-[var(--accent-soft)] px-5 py-3 text-[var(--accent-strong)] transition hover:-translate-y-px hover:bg-[var(--accent-soft-hover)]";

export default function HomePage() {
  const router = useRouter();
  const [roomInput, setRoomInput] = useState("");
  const { t } = useI18n();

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
    <main className="mx-auto w-[min(1180px,calc(100%-2rem))] px-0 py-6 pb-16">
      <section className={panelClass}>
        <h1 className="max-w-[10ch] text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.95] font-bold tracking-[0.08em]">{t("home.hero")}</h1>
        <p className="max-w-[58ch] text-[1.06rem] leading-7 text-[var(--muted)]">
          {t("home.subtitle")}
        </p>

        <div className="grid max-w-[520px] gap-4">
          <button
            type="button"
            className={primaryButtonClass}
            onClick={handleCreateRoom}
          >
            {t("home.createRoom")}
          </button>

          <div className="grid gap-2">
            <label className="grid gap-2">
              <span className="text-sm text-[var(--muted)]">{t("home.joinExistingRoom")}</span>
              <input
                className={inputClass}
                maxLength={5}
                value={roomInput}
                onChange={(event) => setRoomInput(event.target.value)}
                placeholder="Ab3Xq"
              />
            </label>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={handleJoinRoom}
            >
              {t("home.joinRoom")}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
