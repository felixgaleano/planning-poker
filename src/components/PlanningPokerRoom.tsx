"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { usePlanningPokerRoom } from "@/hooks/usePlanningPokerRoom";
import type { PlanningPokerEvent, VoteScale, VoteValue } from "@/types/planning-poker";

const VOTE_SCALES: Record<VoteScale, { label: string; values: VoteValue[] }> = {
  fibonacci: {
    label: "Fibonacci",
    values: ["0", "1/2", "1", "2", "3", "5", "8", "13", "21", "34", "55", "89", "?", "coffee"],
  },
  modified_fibonacci: {
    label: "Modified Fibonacci",
    values: ["0", "1/2", "1", "2", "3", "5", "8", "13", "20", "40", "100", "?", "coffee"],
  },
  t_shirt_sizes: {
    label: "T-Shirt Sizes",
    values: ["XS", "S", "M", "L", "XL", "XXL", "?", "coffee"],
  },
  linear: {
    label: "Linear",
    values: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "?", "coffee"],
  },
};

const EVENT_LABELS: Record<PlanningPokerEvent["type"], string> = {
  member_joined: "joined",
  member_left: "left",
  vote_submitted: "vote submitted",
  vote_changed: "vote changed",
  vote_scale_changed: "changed the vote scale",
  reveal_requested: "reveal requested",
  round_revealed: "round revealed",
  round_reset: "round reset",
  story_changed: "story changed",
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

  return "Someone";
}

type PlanningPokerRoomProps = {
  roomCode: string;
};

function formatTime(isoString: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(isoString));
}

function formatVoteValue(vote: VoteValue) {
  if (vote === "coffee") {
    return "☕";
  }

  return vote;
}

export function PlanningPokerRoom({ roomCode }: PlanningPokerRoomProps) {
  const [draftName, setDraftName] = useState("");
  const [joinedName, setJoinedName] = useState("");
  const [draftStory, setDraftStory] = useState("");
  const [copied, setCopied] = useState(false);
  const [roomUrl, setRoomUrl] = useState(() => `/${roomCode}`);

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
    <main className="room-shell">
      <section className="hero-panel">
        <div>
          <Link href="/" className="back-link">
            Home
          </Link>
          <p className="eyebrow">Realtime planning poker</p>
          <h1>Room {roomCode}</h1>
          <p className="hero-copy">
            Share the link, let everyone vote privately, then reveal the round together.
          </p>
        </div>

        <div className="hero-actions">
          {joinedName ? (
            <div className="field">
              <span>Your name</span>
              <div className="locked-value">{joinedName}</div>
            </div>
          ) : (
            <div className="field">
              <span>Choose your name before joining</span>
              <div className="join-inline">
                <input
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleJoinRoom();
                    }
                  }}
                  placeholder="Your display name"
                />
                <button
                  type="button"
                  className="primary-button"
                  onClick={handleJoinRoom}
                  disabled={!draftName.trim()}
                >
                  Join room
                </button>
              </div>
            </div>
          )}

          <div className="link-box">
            <code>{roomUrl}</code>
            <button type="button" className="copy-link-button" onClick={() => void handleCopyLink()}>
              {/* <span className="copy-link-icon" aria-hidden="true">
                {copied ? "OK" : "->"}
              </span> */}
              <span>{copied ? "Copied" : "Copy link"}</span>
            </button>
          </div>

          <div className="status-row">
            <span className={connected ? "status-pill online" : "status-pill offline"}>
              {joinedName
                ? connected
                  ? "Connected"
                  : "Connecting..."
                : "Choose a name to join"}
            </span>
            {error ? <span className="error-text">{error}</span> : null}
          </div>
        </div>
      </section>

      {!joinedName ? (
        <section className="panel prejoin-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Join room</p>
              <h2>Pick a name, then enter the session</h2>
            </div>
          </div>
          <p className="hero-copy">
            Your name is locked once you join so presence stays stable and the room only emits one
            join event for you.
          </p>
        </section>
      ) : (
        <section className="grid-layout">
        <article className="panel story-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Current story</p>
              <h2>Round focus</h2>
            </div>
            <button type="button" className="secondary-button" onClick={() => void changeStory(draftStory)}>
              Update story
            </button>
          </div>

          <textarea
            value={draftStory}
            onChange={(event) => setDraftStory(event.target.value)}
            placeholder="Describe the story or task being estimated..."
          />
        </article>

        <article className="panel members-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Participants</p>
              <h2>{members.length} in room</h2>
            </div>
            <p className="metric">{voteCount} vote(s)</p>
          </div>

          <div className="member-list">
            {members.map((member) => {
              const vote = votes[member.id];
              const isMe = member.id === me.id;

              return (
                <div key={member.id} className="member-card">
                  <div>
                    <strong>
                      {member.name}
                      {isMe ? " (you)" : ""}
                    </strong>
                    {/* <p>Joined {formatTime(member.onlineAt)}</p> */}
                  </div>
                  <div className="vote-badge">
                    {vote ? (revealed ? formatVoteValue(vote) : "Voted") : "Waiting"}
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel voting-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Vote cards</p>
              <h2>Choose an estimate</h2>
            </div>
          </div>

          <label className="field">
            <span>Voting scale</span>
            <select
              className="scale-select"
              value={voteScale}
              onChange={(event) => void changeVoteScale(event.target.value as VoteScale)}
            >
              {Object.entries(VOTE_SCALES).map(([scale, config]) => (
                <option key={scale} value={scale}>
                  {config.label}
                </option>
              ))}
            </select>
          </label>

          <div className="card-grid">
            {cardValues.map((value) => (
              <button
                key={value}
                type="button"
                className={votes[me.id] === value ? "vote-card active" : "vote-card"}
                onClick={() => void submitVote(value)}
              >
                {formatVoteValue(value)}
              </button>
            ))}
          </div>

          <div className="action-row">
            <button type="button" className="primary-button" onClick={() => void reveal()}>
              Reveal cards
            </button>
            <button type="button" className="secondary-button" onClick={() => void resetRound()}>
              Reset round
            </button>
          </div>
        </article>

        <article className="panel events-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Session events</p>
              <h2>Realtime activity</h2>
            </div>
          </div>

          <div className="event-list">
            {events.length === 0 ? (
              <p className="empty-state">Events will appear here once the room becomes active.</p>
            ) : (
              events.map((event, index) => (
                <div key={`${event.type}-${event.sentAt}-${index}`} className="event-item">
                  <strong>
                    [{getEventActor(event)}] {EVENT_LABELS[event.type]}
                  </strong>
                  <span>{formatTime(event.sentAt)}</span>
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
