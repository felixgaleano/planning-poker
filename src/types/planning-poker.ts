export type PlanningPokerEventType =
  | "member_joined"
  | "member_left"
  | "vote_submitted"
  | "vote_changed"
  | "vote_scale_changed"
  | "reveal_requested"
  | "round_revealed"
  | "round_reset"
  | "story_changed";

export type VoteScale = "fibonacci" | "modified_fibonacci" | "t_shirt_sizes" | "linear";

export type VoteValue =
  | "coffee"
  | "0"
  | "1/2"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "13"
  | "20"
  | "21"
  | "34"
  | "40"
  | "55"
  | "89"
  | "100"
  | "XS"
  | "S"
  | "M"
  | "L"
  | "XL"
  | "XXL"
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
  vote_scale_changed: { memberId: string; memberName: string; scale: VoteScale };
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
