import type { FoodFilters } from "@/types/food";

export type GroupRoomStatus = "lobby" | "result";

export interface GroupRoom {
  id: string;
  code: string;
  hostId: string;
  status: GroupRoomStatus;
  filters: FoodFilters;
  candidateFoodIds: number[];
  selectedFoodId: number | null;
  createdAt: string;
  expiresAt: string;
}

export interface GroupParticipant {
  roomId: string;
  userId: string;
  nickname: string;
  ready: boolean;
  joinedAt: string;
}

export interface GroupVeto {
  roomId: string;
  userId: string;
  foodId: number;
  createdAt: string;
}

export interface GroupSnapshot {
  room: GroupRoom;
  participants: GroupParticipant[];
  vetoes: GroupVeto[];
}
