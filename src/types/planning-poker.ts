export type PlanningPokerEventType =
  | "member_joined"
  | "member_left"
  | "vote_submitted"
  | "vote_changed"
  | "reveal_requested"
  | "round_revealed"
  | "round_reset"
  | "story_changed";

export type VoteValue =
  | "0"
  | "1/2"
  | "1"
  | "2"
  | "3"
  | "5"
  | "8"
  | "13"
  | "21"
  | "34"
  | "55"
  | "89"
  | "?";

export type Member = {
  id: string;
  name: string;
  onlineAt: string;
};

export type PlanningPokerEventPayloadMap = {
  member_joined: { member: Member };
  member_left: { memberId: string; memberName: string };
  vote_submitted: { memberId: string; memberName: string; vote: VoteValue };
  vote_changed: { memberId: string; memberName: string; vote: VoteValue };
  reveal_requested: { memberId: string; memberName: string };
  round_revealed: { requestedBy: string; requestedByName: string; revealedAt: string };
  round_reset: { requestedBy: string; requestedByName: string; resetAt: string };
  story_changed: { memberId: string; memberName: string; story: string };
};

export type PlanningPokerEvent<T extends PlanningPokerEventType = PlanningPokerEventType> = {
  type: T;
  payload: PlanningPokerEventPayloadMap[T];
  sentAt: string;
};
