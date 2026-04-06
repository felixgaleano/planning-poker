"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useI18n } from "@/components/I18nProvider";
import { usePlanningPokerRoom } from "@/hooks/usePlanningPokerRoom";
import type { TranslationKey } from "@/lib/i18n";
import type { PlanningPokerEvent, VoteScale, VoteValue } from "@/types/planning-poker";

const VOTE_SCALES: Record<VoteScale, { labelKey: TranslationKey; values: VoteValue[] }> = {
  fibonacci: {
    labelKey: "voteScale.fibonacci",
    values: ["0", "1/2", "1", "2", "3", "5", "8", "13", "21", "34", "55", "89", "?", "coffee"],
  },
  modified_fibonacci: {
    labelKey: "voteScale.modified_fibonacci",
    values: ["0", "1/2", "1", "2", "3", "5", "8", "13", "20", "40", "100", "?", "coffee"],
  },
  t_shirt_sizes: {
    labelKey: "voteScale.t_shirt_sizes",
    values: ["XS", "S", "M", "L", "XL", "XXL", "?", "coffee"],
  },
  linear: {
    labelKey: "voteScale.linear",
    values: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "?", "coffee"],
  },
};

function getEventActor(event: PlanningPokerEvent) {
  if ("member" in event.payload) {
    return event.payload.member.name;
  }

  if ("memberName" in event.payload) {
    return event.payload.memberName;
  }

  if ("requestedByName" in event.payload) {
    return event.payload.requestedByName;
  }

  return null;
}

type PlanningPokerRoomProps = {
  roomCode: string;
};

function formatVoteValue(vote: VoteValue) {
  if (vote === "coffee") {
    return "☕";
  }

  return vote;
}

const panelClass =
  "rounded-[28px] border border-[var(--border-soft)] bg-[var(--surface-panel)] p-6 shadow-[var(--shadow-panel)] backdrop-blur-xl";
const eyebrowClass =
  "mb-2 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-[var(--accent-strong)]";
const inputClass =
  "w-full rounded-[18px] border border-[var(--border-strong)] bg-[var(--surface-input)] px-4 py-[0.95rem] text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-ring)]";
const primaryButtonClass =
  "rounded-[18px] bg-[var(--accent)] px-5 py-3 text-white shadow-[var(--shadow-button)] transition hover:-translate-y-px hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 disabled:transform-none";
const secondaryButtonClass =
  "rounded-[18px] bg-[var(--accent-soft)] px-5 py-3 text-[var(--accent-strong)] transition hover:-translate-y-px hover:bg-[var(--accent-soft-hover)]";
const cardSurfaceClass =
  "rounded-[18px] border border-[var(--border-soft)] bg-[var(--surface-subtle)]";
const statusBadgeClass =
  "inline-flex min-w-[84px] items-center justify-center rounded-full px-3 py-2";
const inactiveVoteCardClass =
  "min-h-[88px] rounded-[18px] border border-[var(--border-soft)] bg-[var(--surface-elevated)] text-xl text-[var(--foreground)] transition hover:-translate-y-px hover:border-[var(--accent-focus)]";
const activeVoteCardClass =
  "min-h-[88px] rounded-[18px] border border-transparent bg-[var(--accent)] text-xl text-white shadow-[var(--shadow-button)] transition hover:-translate-y-px hover:bg-[var(--accent-hover)]";
const copyLinkButtonClass =
  "inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-[var(--accent-strong)] shadow-[var(--shadow-soft)] transition hover:-translate-y-px hover:border-[var(--accent-focus)]";

export function PlanningPokerRoom({ roomCode }: PlanningPokerRoomProps) {
  const [draftName, setDraftName] = useState("");
  const [joinedName, setJoinedName] = useState("");
  const [draftStory, setDraftStory] = useState("");
  const [copied, setCopied] = useState(false);
  const [roomUrl, setRoomUrl] = useState(() => `/${roomCode}`);
  const [votePanelHeight, setVotePanelHeight] = useState<number | null>(null);
  const votePanelRef = useRef<HTMLElement | null>(null);
  const { locale, t } = useI18n();

  useEffect(() => {
    const storedName = window.localStorage.getItem("planning-poker:name");
    if (storedName) {
      setDraftName(storedName);
    }
  }, []);

  useEffect(() => {
    setRoomUrl(`${window.location.origin}/${roomCode}`);
  }, [roomCode]);

  const {
    connected,
    error,
    events,
    members,
    votes,
    voteScale,
    story,
    revealed,
    me,
    changeStory,
    changeVoteScale,
    submitVote,
    reveal,
    resetRound,
  } = usePlanningPokerRoom(roomCode, joinedName);

  useEffect(() => {
    setDraftStory(story);
  }, [story]);

  const voteCount = Object.keys(votes).length;
  const cardValues = VOTE_SCALES[voteScale].values;

  useLayoutEffect(() => {
    if (!joinedName || !votePanelRef.current) {
      return;
    }

    let frameId = 0;

    const updateHeight = () => {
      if (!votePanelRef.current) {
        return;
      }

      setVotePanelHeight(votePanelRef.current.getBoundingClientRect().height);
    };

    const scheduleUpdate = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(updateHeight);
    };

    scheduleUpdate();

    const observer = new ResizeObserver(() => {
      scheduleUpdate();
    });

    observer.observe(votePanelRef.current);
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", scheduleUpdate);
      window.cancelAnimationFrame(frameId);
    };
  }, [joinedName, voteScale, cardValues.length]);

  async function handleCopyLink() {
    const shareUrl = window.location.href;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function handleJoinRoom() {
    const trimmed = draftName.trim();
    if (!trimmed) {
      return;
    }

    setJoinedName(trimmed);
    window.localStorage.setItem("planning-poker:name", trimmed);
  }

  return (
    <main className="mx-auto w-[min(1180px,calc(100%-2rem))] px-0 py-6 pb-16">
      <section className={`${panelClass} mb-6 grid gap-6 md:grid-cols-[1.2fr_1fr]`}>
        <div>
          <Link href="/" className="mb-4 inline-flex text-[var(--muted)] transition hover:text-[var(--muted-strong)]">
            {t("room.home")}
          </Link>
          <p className={eyebrowClass}>{t("room.eyebrow")}</p>
          <h1 className="mb-3 max-w-[12ch] text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.95] font-bold">
            {t("room.title", { roomCode })}
          </h1>
          <p className="max-w-[58ch] text-[1.06rem] leading-7 text-[var(--muted)]">
            {t("room.subtitle")}
          </p>
        </div>

        <div className="grid gap-4">
          {joinedName ? (
            <div className="grid gap-2">
              <span className="text-sm text-[var(--muted)]">{t("room.yourName")}</span>
              <div className="rounded-[18px] border border-[var(--border-strong)] bg-[var(--surface-input)] px-4 py-[0.95rem]">
                {joinedName}
              </div>
            </div>
          ) : (
            <div className="grid gap-2">
              <span className="text-sm text-[var(--muted)]">{t("room.chooseName")}</span>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
                <input
                  className={inputClass}
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleJoinRoom();
                    }
                  }}
                  placeholder={t("room.displayNamePlaceholder")}
                />
                <button
                  type="button"
                  className={primaryButtonClass}
                  onClick={handleJoinRoom}
                  disabled={!draftName.trim()}
                >
                  {t("room.joinRoom")}
                </button>
              </div>
            </div>
          )}

          <div className="grid items-center gap-4 rounded-[20px] border border-[var(--border-soft)] bg-[var(--surface-elevated)] p-3 sm:grid-cols-[1fr_auto]">
            <code className="overflow-x-auto whitespace-nowrap text-sm text-[var(--muted-strong)]">{roomUrl}</code>
            <button
              type="button"
              className={copyLinkButtonClass}
              onClick={() => void handleCopyLink()}
            >
              <span>{copied ? t("room.copied") : t("room.copyLink")}</span>
            </button>
          </div>

          <div className="grid gap-2">
            <span
              className={
                connected
                  ? "inline-flex w-fit items-center rounded-full bg-[var(--success-bg)] px-3 py-2 text-sm text-[var(--success-fg)]"
                  : "inline-flex w-fit items-center rounded-full bg-[var(--warning-bg)] px-3 py-2 text-sm text-[var(--warning-fg)]"
              }
            >
              {joinedName
                ? connected
                  ? t("room.connected")
                  : t("room.connecting")
                : t("room.chooseNameToJoin")}
            </span>
            {error ? <span className="text-sm text-[var(--danger)]">{error}</span> : null}
          </div>
        </div>
      </section>

      {!joinedName ? (
        <section className={`${panelClass} max-w-[720px]`}>
          <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
            <div>
              <p className={eyebrowClass}>{t("room.joinSectionEyebrow")}</p>
              <h2 className="text-2xl font-semibold">{t("room.joinSectionTitle")}</h2>
            </div>
          </div>
          <p className="max-w-[58ch] text-[1.06rem] leading-7 text-[var(--muted)]">
            {t("room.joinSectionDescription")}
          </p>
        </section>
      ) : (
        <section className="grid items-stretch gap-4 md:grid-cols-2">
          <article className={`${panelClass} grid h-full grid-rows-[auto_minmax(0,1fr)]`}>
            <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <p className={eyebrowClass}>{t("room.currentStory")}</p>
                <h2 className="text-2xl font-semibold">{t("room.roundFocus")}</h2>
              </div>
              <button type="button" className={secondaryButtonClass} onClick={() => void changeStory(draftStory)}>
                {t("room.updateStory")}
              </button>
            </div>

            <textarea
              className={`${inputClass} h-full min-h-[150px] resize-none`}
              value={draftStory}
              onChange={(event) => setDraftStory(event.target.value)}
              placeholder={t("room.storyPlaceholder")}
            />
          </article>

          <article className={panelClass}>
            <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <p className={eyebrowClass}>{t("room.participants")}</p>
                <h2 className="text-2xl font-semibold">{t("room.inRoom", { count: members.length })}</h2>
              </div>
              <p className="text-[var(--muted)]">{t("room.voteCount", { count: voteCount })}</p>
            </div>

            <div className="grid gap-3">
              {members.map((member) => {
                const vote = votes[member.id];
                const isMe = member.id === me.id;

                return (
                  <div
                    key={member.id}
                    className={`${cardSurfaceClass} grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-4`}
                  >
                    <div className="flex items-center">
                      <strong>
                        {member.name}
                        {isMe ? t("room.youSuffix") : ""}
                      </strong>
                    </div>
                    <div className={`${statusBadgeClass} bg-[var(--accent-soft)] text-[var(--accent-strong)]`}>
                      {vote ? (revealed ? formatVoteValue(vote) : t("room.voted")) : t("room.waiting")}
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          <article ref={votePanelRef} className={panelClass}>
            <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <p className={eyebrowClass}>{t("room.voteCards")}</p>
                <h2 className="text-2xl font-semibold">{t("room.chooseEstimate")}</h2>
              </div>
            </div>

            <label className="mb-3 grid gap-2">
              <span className="text-sm text-[var(--muted)]">{t("room.votingScale")}</span>
              <select
                className={`${inputClass} mb-2 appearance-none shadow-none`}
                value={voteScale}
                onChange={(event) => void changeVoteScale(event.target.value as VoteScale)}
              >
                {Object.entries(VOTE_SCALES).map(([scale, config]) => (
                  <option key={scale} value={scale}>
                    {t(config.labelKey)}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(72px,1fr))] gap-3">
              {cardValues.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={votes[me.id] === value ? activeVoteCardClass : inactiveVoteCardClass}
                  onClick={() => void submitVote(value)}
                >
                  {formatVoteValue(value)}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <button type="button" className={primaryButtonClass} onClick={() => void reveal()}>
                {t("room.revealCards")}
              </button>
              <button type="button" className={secondaryButtonClass} onClick={() => void resetRound()}>
                {t("room.resetRound")}
              </button>
            </div>
          </article>

          <article
            className={`${panelClass} flex min-h-0 self-stretch flex-col overflow-hidden`}
            style={votePanelHeight ? { height: `${votePanelHeight}px` } : undefined}
          >
            <div className="mb-4 grid shrink-0 gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <p className={eyebrowClass}>{t("room.sessionEvents")}</p>
                <h2 className="text-2xl font-semibold">{t("room.realtimeActivity")}</h2>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {events.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">{t("room.eventsEmpty")}</p>
              ) : (
                events.map((event, index) => (
                  <div
                    key={`${event.type}-${event.sentAt}-${index}`}
                    className={`${cardSurfaceClass} grid grid-cols-[1fr_auto] gap-3 px-4 py-4`}
                  >
                    <strong>
                      [{getEventActor(event) ?? t("event.someone")}] {t(`event.${event.type}` as TranslationKey)}
                    </strong>
                    <span className="text-sm text-[var(--muted)]">
                      {new Intl.DateTimeFormat(locale, {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      }).format(new Date(event.sentAt))}
                    </span>
                  </div>
                ))
              )}
            </div>
          </article>
        </section>
      )}
    </main>
  );
}
