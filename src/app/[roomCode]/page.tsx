import { PlanningPokerRoom } from "@/components/PlanningPokerRoom";

type RoomPageProps = {
  params: Promise<{
    roomCode: string;
  }>;
};

export default async function RoomPage({ params }: RoomPageProps) {
  const { roomCode } = await params;

  return <PlanningPokerRoom roomCode={roomCode} />;
}
