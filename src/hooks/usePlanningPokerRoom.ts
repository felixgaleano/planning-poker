"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase";
import type {
  Member,
  PlanningPokerEvent,
  PlanningPokerEventPayloadMap,
  PlanningPokerEventType,
  VoteScale,
  VoteValue,
} from "@/types/planning-poker";

const MAX_EVENTS = 24;

type MemberPresenceState = {
  presence_ref?: string;
  user_id: string;
  name: string;
  online_at: string;
}[];

type VotesState = Record<string, VoteValue>;

type RoomState = {
  members: Member[];
  votes: VotesState;
  voteScale: VoteScale;
  revealed: boolean;
  story: string;
  events: PlanningPokerEvent[];
  connected: boolean;
  error: string | null;
};

const DEFAULT_STATE: RoomState = {
  members: [],
  votes: {},
  voteScale: "fibonacci",
  revealed: false,
  story: "",
  events: [],
  connected: false,
  error: null,
};

function eventWithTimestamp<T extends PlanningPokerEventType>(
  type: T,
  payload: PlanningPokerEventPayloadMap[T],
): PlanningPokerEvent<T> {
  return {
    type,
    payload,
    sentAt: new Date().toISOString(),
  };
}

function sortMembers(members: Member[]) {
  return [...members].sort((first, second) => first.name.localeCompare(second.name));
}

function uniqueMembersById(members: Member[]) {
  const membersById = new Map<string, Member>();

  members.forEach((member) => {
    const existingMember = membersById.get(member.id);

    if (!existingMember || existingMember.onlineAt < member.onlineAt) {
      membersById.set(member.id, member);
    }
  });

  return Array.from(membersById.values());
}

function readPresenceMember(presence: unknown) {
  const maybePresence = presence as {
    user_id?: string;
    name?: string;
    online_at?: string;
  };

  if (!maybePresence.user_id || !maybePresence.name || !maybePresence.online_at) {
    return null;
  }

  return {
    id: maybePresence.user_id,
    name: maybePresence.name,
    onlineAt: maybePresence.online_at,
  } satisfies Member;
}

export function usePlanningPokerRoom(roomCode: string, memberName: string) {
  const [state, setState] = useState<RoomState>(DEFAULT_STATE);
  const [memberId] = useState(() => crypto.randomUUID());
  const [onlineAt] = useState(() => new Date().toISOString());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const previousVotesRef = useRef<VotesState>({});

  const member = useMemo<Member>(
    () => ({
      id: memberId,
      name: memberName || "Anonymous",
      onlineAt,
    }),
    [memberId, memberName, onlineAt],
  );

  useEffect(() => {
    if (!memberName) {
      return;
    }

    let isActive = true;
    let supabase;

    try {
      supabase = getSupabaseBrowserClient();
    } catch (error) {
      setState((current) => ({
        ...current,
        connected: false,
        error: error instanceof Error ? error.message : "Unable to create the Supabase client.",
      }));

      return;
    }

    const channel = supabase.channel(`planning-poker:${roomCode}`, {
      config: {
        broadcast: {
          self: false,
        },
        presence: {
          key: member.id,
        },
      },
    });

    channelRef.current = channel;

    const appendEvent = (event: PlanningPokerEvent) => {
      setState((current) => ({
        ...current,
        events: [event, ...current.events].slice(0, MAX_EVENTS),
      }));
    };

    const sendEvent = async <T extends PlanningPokerEventType>(
      type: T,
      payload: PlanningPokerEventPayloadMap[T],
    ) => {
      const event = eventWithTimestamp(type, payload);

      appendEvent(event);
      await channel.send({
        type: "broadcast",
        event: type,
        payload: event,
      });
    };

    const updateMembersFromPresence = () => {
      const presenceState = channel.presenceState<MemberPresenceState>();
      const members = Object.entries(presenceState).flatMap(([memberId, presences]) =>
        presences
          .map((presence) => readPresenceMember({ ...presence, user_id: memberId }))
          .filter((presence): presence is Member => presence !== null),
      );

      setState((current) => ({
        ...current,
        members: sortMembers(uniqueMembersById(members)),
      }));
    };

    channel
      .on("presence", { event: "sync" }, () => {
        updateMembersFromPresence();
      })
      .on("presence", { event: "join" }, ({ newPresences }) => {
        updateMembersFromPresence();

        newPresences.forEach((presence) => {
          const joinedMember = readPresenceMember(presence);

          if (!joinedMember) {
            return;
          }

          appendEvent(
            eventWithTimestamp("member_joined", {
              member: joinedMember,
            }),
          );
        });
      })
      .on("presence", { event: "leave" }, ({ leftPresences }) => {
        updateMembersFromPresence();

        leftPresences.forEach((presence) => {
          const leftMember = readPresenceMember(presence);

          if (!leftMember) {
            return;
          }

          appendEvent(
            eventWithTimestamp("member_left", {
              memberId: leftMember.id,
              memberName: leftMember.name,
            }),
          );
        });
      })
      .on("broadcast", { event: "story_changed" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"story_changed">;

        setState((current) => ({
          ...current,
          story: event.payload.story,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .on("broadcast", { event: "vote_submitted" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"vote_submitted">;

        setState((current) => ({
          ...current,
          votes: {
            ...current.votes,
            [event.payload.memberId]: event.payload.vote,
          },
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .on("broadcast", { event: "vote_changed" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"vote_changed">;

        setState((current) => ({
          ...current,
          votes: {
            ...current.votes,
            [event.payload.memberId]: event.payload.vote,
          },
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .on("broadcast", { event: "vote_scale_changed" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"vote_scale_changed">;

        previousVotesRef.current = {};

        setState((current) => ({
          ...current,
          voteScale: event.payload.scale,
          votes: {},
          revealed: false,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .on("broadcast", { event: "reveal_requested" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"reveal_requested">;

        setState((current) => ({
          ...current,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .on("broadcast", { event: "round_revealed" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"round_revealed">;

        setState((current) => ({
          ...current,
          revealed: true,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .on("broadcast", { event: "round_reset" }, ({ payload }) => {
        const event = payload as PlanningPokerEvent<"round_reset">;

        previousVotesRef.current = {};

        setState((current) => ({
          ...current,
          votes: {},
          revealed: false,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));
      })
      .subscribe(async (status) => {
        if (!isActive) {
          return;
        }

        if (status === "SUBSCRIBED") {
          await channel.track({
            user_id: member.id,
            name: member.name,
            online_at: member.onlineAt,
          });

          setState((current) => ({
            ...current,
            connected: true,
            error: null,
          }));
        }

        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setState((current) => ({
            ...current,
            connected: false,
            error: "Unable to connect to Supabase Realtime for this room.",
          }));
        }

        if (status === "CLOSED") {
          setState((current) => ({
            ...current,
            connected: false,
          }));
        }
      });

    return () => {
      isActive = false;

      void channel.send({
        type: "broadcast",
        event: "member_left",
        payload: eventWithTimestamp("member_left", { memberId: member.id, memberName: member.name }),
      });

      void supabase.removeChannel(channel);
    };
  }, [member, memberName, roomCode]);

  const api = useMemo(
    () => ({
      async changeStory(story: string) {
        setState((current) => ({
          ...current,
          story,
        }));

        const channel = channelRef.current;
        if (!channel) {
          return;
        }

        const event = eventWithTimestamp("story_changed", {
          memberId: member.id,
          memberName: member.name,
          story,
        });

        setState((current) => ({
          ...current,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));

        await channel.send({
          type: "broadcast",
          event: event.type,
          payload: event,
        });
      },

      async submitVote(vote: VoteValue) {
        const previousVote = state.votes[member.id];
        const eventType = previousVote ? "vote_changed" : "vote_submitted";
        const event = eventWithTimestamp(eventType, {
          memberId: member.id,
          memberName: member.name,
          vote,
        });

        setState((current) => ({
          ...current,
          votes: {
            ...current.votes,
            [member.id]: vote,
          },
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));

        const channel = channelRef.current;
        if (!channel) {
          return;
        }

        await channel.send({
          type: "broadcast",
          event: event.type,
          payload: event,
        });
      },

      async reveal() {
        const channel = channelRef.current;
        if (!channel) {
          return;
        }

        const requestEvent = eventWithTimestamp("reveal_requested", {
          memberId: member.id,
          memberName: member.name,
        });
        const revealEvent = eventWithTimestamp("round_revealed", {
          requestedBy: member.id,
          requestedByName: member.name,
          revealedAt: new Date().toISOString(),
        });

        setState((current) => ({
          ...current,
          revealed: true,
          events: [revealEvent, requestEvent, ...current.events].slice(0, MAX_EVENTS),
        }));

        await channel.send({
          type: "broadcast",
          event: requestEvent.type,
          payload: requestEvent,
        });

        await channel.send({
          type: "broadcast",
          event: revealEvent.type,
          payload: revealEvent,
        });
      },

      async changeVoteScale(scale: VoteScale) {
        const channel = channelRef.current;
        if (!channel) {
          return;
        }

        previousVotesRef.current = {};

        const event = eventWithTimestamp("vote_scale_changed", {
          memberId: member.id,
          memberName: member.name,
          scale,
        });

        setState((current) => ({
          ...current,
          voteScale: scale,
          votes: {},
          revealed: false,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));

        await channel.send({
          type: "broadcast",
          event: event.type,
          payload: event,
        });
      },

      async resetRound() {
        const channel = channelRef.current;
        if (!channel) {
          return;
        }

        const event = eventWithTimestamp("round_reset", {
          requestedBy: member.id,
          requestedByName: member.name,
          resetAt: new Date().toISOString(),
        });

        setState((current) => ({
          ...current,
          votes: {},
          revealed: false,
          events: [event, ...current.events].slice(0, MAX_EVENTS),
        }));

        await channel.send({
          type: "broadcast",
          event: event.type,
          payload: event,
        });
      },
    }),
    [member.id, member.name, state.votes],
  );

  return {
    ...state,
    me: member,
    ...api,
  };
}
