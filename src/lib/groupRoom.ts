import type { User } from "@supabase/supabase-js";
import type { FoodFilters } from "@/types/food";
import type {
  GroupParticipant,
  GroupRoom,
  GroupRoomStatus,
  GroupSnapshot,
  GroupVeto,
} from "@/types/group";
import { getSiteUrl } from "./resultShare";
import { getSupabaseClient } from "./supabase";

interface GroupRoomRow {
  id: string;
  code: string;
  host_id: string;
  status: GroupRoomStatus;
  filters: FoodFilters;
  candidate_food_ids: number[];
  selected_food_id: number | null;
  created_at: string;
  expires_at: string;
}

interface GroupParticipantRow {
  room_id: string;
  user_id: string;
  nickname: string;
  ready: boolean;
  joined_at: string;
}

interface GroupVetoRow {
  room_id: string;
  user_id: string;
  food_id: number;
  created_at: string;
}

const ROOM_CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let authPromise: Promise<User> | null = null;

function mapRoom(row: GroupRoomRow): GroupRoom {
  return {
    id: row.id,
    code: row.code,
    hostId: row.host_id,
    status: row.status,
    filters: row.filters,
    candidateFoodIds: row.candidate_food_ids,
    selectedFoodId: row.selected_food_id,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

function mapParticipant(row: GroupParticipantRow): GroupParticipant {
  return {
    roomId: row.room_id,
    userId: row.user_id,
    nickname: row.nickname,
    ready: row.ready,
    joinedAt: row.joined_at,
  };
}

function mapVeto(row: GroupVetoRow): GroupVeto {
  return {
    roomId: row.room_id,
    userId: row.user_id,
    foodId: row.food_id,
    createdAt: row.created_at,
  };
}

function getRpcId(data: unknown): string {
  if (typeof data === "string" && data.length > 0) return data;
  throw new Error("ROOM_RESPONSE_INVALID");
}

function throwRequestError(error: { code?: string; message: string } | null) {
  if (!error) return;
  const mapped: Record<string, string> = {
    ROOM_EXPIRED: "這個房間已經過期了。重新開一團吧。",
    ROOM_NOT_FOUND: "找不到這個房間，代碼可能打錯了。",
    ROOM_LOCKED: "已經抽完了，現在不能再修改。",
    NEED_MORE_PARTICIPANTS: "至少要兩個人，才叫揪團啦。",
    NOT_ALL_READY: "還有人沒按準備完成。",
    NO_CANDIDATES: "大家嫌到一個都不剩，先取消幾個排除。",
    VETO_LIMIT: "每個人最多排除 3 個，要求很多喔。",
  };

  const knownMessage = Object.entries(mapped).find(([code]) =>
    error.message.includes(code),
  )?.[1];
  throw new Error(knownMessage ?? "連線沒有成功，請稍後再試一次。");
}

async function createAnonymousUser(): Promise<User> {
  const supabase = getSupabaseClient();
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session?.user) return sessionData.session.user;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    throw new Error("匿名加入失敗，請確認 Supabase 已開啟 Anonymous Sign-Ins。");
  }
  return data.user;
}

export async function ensureGroupUser(): Promise<User> {
  if (!authPromise) {
    authPromise = createAnonymousUser().catch((error) => {
      authPromise = null;
      throw error;
    });
  }
  return authPromise;
}

export function createRoomCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(
    bytes,
    (byte) => ROOM_CODE_CHARACTERS[byte % ROOM_CODE_CHARACTERS.length],
  ).join("");
}

export function normalizeRoomCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 6);
}

export function getGroupRoomUrl(code: string): string {
  return `${getSiteUrl()}/group/?room=${encodeURIComponent(code)}`;
}

export async function createGroupRoom(input: {
  nickname: string;
  filters: FoodFilters;
  candidateFoodIds: number[];
}): Promise<{ roomId: string; code: string; userId: string }> {
  const supabase = getSupabaseClient();
  const user = await ensureGroupUser();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = createRoomCode();
    const { data, error } = await supabase.rpc("create_group_room", {
      p_candidate_food_ids: input.candidateFoodIds,
      p_code: code,
      p_filters: input.filters,
      p_nickname: input.nickname.trim(),
    });

    if (!error) {
      return { roomId: getRpcId(data), code, userId: user.id };
    }
    if (error.code !== "23505") throwRequestError(error);
  }

  throw new Error("房間代碼一直撞號，命運今天很塞。請再試一次。");
}

export async function joinGroupRoom(
  code: string,
  nickname: string,
): Promise<{ roomId: string; userId: string }> {
  const supabase = getSupabaseClient();
  const user = await ensureGroupUser();
  const { data, error } = await supabase.rpc("join_group_room", {
    p_code: normalizeRoomCode(code),
    p_nickname: nickname.trim(),
  });
  throwRequestError(error);
  return { roomId: getRpcId(data), userId: user.id };
}

export async function getGroupSnapshot(roomId: string): Promise<GroupSnapshot> {
  const supabase = getSupabaseClient();
  const [roomResponse, participantResponse, vetoResponse] = await Promise.all([
    supabase
      .from("group_rooms")
      .select(
        "id,code,host_id,status,filters,candidate_food_ids,selected_food_id,created_at,expires_at",
      )
      .eq("id", roomId)
      .single(),
    supabase
      .from("group_participants")
      .select("room_id,user_id,nickname,ready,joined_at")
      .eq("room_id", roomId)
      .order("joined_at", { ascending: true }),
    supabase
      .from("group_vetoes")
      .select("room_id,user_id,food_id,created_at")
      .eq("room_id", roomId),
  ]);

  throwRequestError(roomResponse.error);
  throwRequestError(participantResponse.error);
  throwRequestError(vetoResponse.error);

  return {
    room: mapRoom(roomResponse.data as unknown as GroupRoomRow),
    participants: (participantResponse.data as unknown as GroupParticipantRow[]).map(
      mapParticipant,
    ),
    vetoes: (vetoResponse.data as unknown as GroupVetoRow[]).map(mapVeto),
  };
}

export async function setGroupReady(
  roomId: string,
  ready: boolean,
): Promise<void> {
  const { error } = await getSupabaseClient().rpc("set_group_ready", {
    p_ready: ready,
    p_room_id: roomId,
  });
  throwRequestError(error);
}

export async function toggleGroupVeto(
  roomId: string,
  foodId: number,
): Promise<boolean> {
  const { data, error } = await getSupabaseClient().rpc("toggle_group_veto", {
    p_food_id: foodId,
    p_room_id: roomId,
  });
  throwRequestError(error);
  return Boolean(data);
}

export async function drawGroupRoom(roomId: string): Promise<number> {
  const { data, error } = await getSupabaseClient().rpc("draw_group_room", {
    p_room_id: roomId,
  });
  throwRequestError(error);
  if (typeof data !== "number") throw new Error("抽籤結果格式不正確。");
  return data;
}

export function subscribeToGroupRoom(
  roomId: string,
  onChange: () => void,
  onConnectionChange: (connected: boolean) => void,
): () => void {
  const supabase = getSupabaseClient();
  const channel = supabase
    .channel(`group-room-${roomId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "group_rooms", filter: `id=eq.${roomId}` },
      onChange,
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "group_participants",
        filter: `room_id=eq.${roomId}`,
      },
      onChange,
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "group_vetoes",
        filter: `room_id=eq.${roomId}`,
      },
      onChange,
    )
    .subscribe((status) => onConnectionChange(status === "SUBSCRIBED"));

  return () => {
    void supabase.removeChannel(channel);
  };
}
