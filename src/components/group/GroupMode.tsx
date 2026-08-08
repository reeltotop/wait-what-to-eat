"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Confetti from "@/components/Confetti";
import DrawAnimation from "@/components/DrawAnimation";
import FilterPanel from "@/components/FilterPanel";
import { foods } from "@/data/foods";
import { filterFoods } from "@/lib/foodPicker";
import {
  createGroupRoom,
  drawGroupRoom,
  getGroupSnapshot,
  joinGroupRoom,
  normalizeRoomCode,
  setGroupReady,
  subscribeToGroupRoom,
  toggleGroupVeto,
} from "@/lib/groupRoom";
import { isSupabaseConfigured } from "@/lib/supabase";
import { DEFAULT_FILTERS } from "@/types/food";
import type { FoodFilters } from "@/types/food";
import type { GroupSnapshot } from "@/types/group";
import GroupLobby from "./GroupLobby";
import GroupResult from "./GroupResult";
import GroupSetupNotice from "./GroupSetupNotice";
import GroupStart from "./GroupStart";

type GroupStage = "start" | "filters" | "lobby";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "命運連線卡住了，請稍後再試一次。";
}

export default function GroupMode() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRoomValue = searchParams.get("room") ?? "";
  const initialCode = normalizeRoomCode(initialRoomValue);
  const [stage, setStage] = useState<GroupStage>("start");
  const [nickname, setNickname] = useState("");
  const [code, setCode] = useState(initialCode);
  const [filters, setFilters] = useState<FoodFilters>({
    ...DEFAULT_FILTERS,
    categories: [...DEFAULT_FILTERS.categories],
  });
  const [roomId, setRoomId] = useState("");
  const [userId, setUserId] = useState("");
  const [snapshot, setSnapshot] = useState<GroupSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [animatedFoodId, setAnimatedFoodId] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const confettiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const configured = isSupabaseConfigured();

  const selectedFood = useMemo(
    () => foods.find((food) => food.id === snapshot?.room.selectedFoodId) ?? null,
    [snapshot?.room.selectedFoodId],
  );
  const roomHasResult = snapshot?.room.status === "result" && Boolean(selectedFood);
  const shouldAnimateResult =
    roomHasResult && animatedFoodId !== selectedFood?.id;
  const shouldShowResult =
    roomHasResult && animatedFoodId === selectedFood?.id;

  const refreshSnapshot = useCallback(async () => {
    if (!roomId) return;
    try {
      const nextSnapshot = await getGroupSnapshot(roomId);
      setSnapshot(nextSnapshot);
      setError("");
    } catch (refreshError) {
      setError(getErrorMessage(refreshError));
    }
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;
    return subscribeToGroupRoom(
      roomId,
      () => void refreshSnapshot(),
      setConnected,
    );
  }, [refreshSnapshot, roomId]);

  useEffect(() => {
    return () => {
      if (confettiTimer.current) clearTimeout(confettiTimer.current);
    };
  }, []);

  const openRoom = async (nextRoomId: string, nextUserId: string, nextCode: string) => {
    setRoomId(nextRoomId);
    setUserId(nextUserId);
    setCode(nextCode);
    router.replace(`/group/?room=${encodeURIComponent(nextCode)}`);
    const nextSnapshot = await getGroupSnapshot(nextRoomId);
    setSnapshot(nextSnapshot);
    setStage("lobby");
  };

  const handleCreate = () => {
    if (!nickname.trim()) {
      setError("先留個名字，不然大家不知道要怪誰。");
      return;
    }
    setError("");
    setStage("filters");
  };

  const handleCreateRoom = async () => {
    const candidates = filterFoods(foods, filters);
    if (candidates.length === 0) {
      setError("這組條件一個候選都沒有，放寬一點再開團。");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const created = await createGroupRoom({
        nickname,
        filters,
        candidateFoodIds: candidates.map((food) => food.id),
      });
      await openRoom(created.roomId, created.userId, created.code);
    } catch (createError) {
      setError(getErrorMessage(createError));
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!nickname.trim() || code.length !== 6) {
      setError("名字跟 6 碼房間代碼都要填好。");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const joined = await joinGroupRoom(code, nickname);
      await openRoom(joined.roomId, joined.userId, code);
    } catch (joinError) {
      setError(getErrorMessage(joinError));
    } finally {
      setBusy(false);
    }
  };

  const handleReady = async (ready: boolean) => {
    if (!roomId) return;
    setBusy(true);
    setError("");
    try {
      await setGroupReady(roomId, ready);
      await refreshSnapshot();
    } catch (readyError) {
      setError(getErrorMessage(readyError));
    } finally {
      setBusy(false);
    }
  };

  const handleVeto = async (foodId: number) => {
    if (!roomId) return;
    setBusy(true);
    setError("");
    try {
      await toggleGroupVeto(roomId, foodId);
      await refreshSnapshot();
    } catch (vetoError) {
      setError(getErrorMessage(vetoError));
    } finally {
      setBusy(false);
    }
  };

  const handleDraw = async () => {
    if (!roomId) return;
    setBusy(true);
    setError("");
    try {
      await drawGroupRoom(roomId);
      await refreshSnapshot();
    } catch (drawError) {
      setError(getErrorMessage(drawError));
    } finally {
      setBusy(false);
    }
  };

  const finishDrawing = useCallback(() => {
    if (!selectedFood) return;
    setAnimatedFoodId(selectedFood.id);
    setShowConfetti(true);
    if (confettiTimer.current) clearTimeout(confettiTimer.current);
    confettiTimer.current = setTimeout(() => setShowConfetti(false), 1900);
  }, [selectedFood]);

  if (!configured) return <GroupSetupNotice />;

  return (
    <>
      {stage === "start" && (
        <GroupStart
          busy={busy}
          code={code}
          error={error}
          invited={Boolean(initialRoomValue)}
          nickname={nickname}
          onCodeChange={(value) => setCode(normalizeRoomCode(value))}
          onCreate={handleCreate}
          onJoin={handleJoinRoom}
          onNicknameChange={setNickname}
        />
      )}

      {stage === "filters" && (
        <div className="relative min-h-full">
          <FilterPanel
            filters={filters}
            mode="group"
            onBack={() => setStage("start")}
            onChange={setFilters}
            onSubmit={handleCreateRoom}
          />
          {busy && <div className="group-busy-overlay">正在把房間架起來⋯</div>}
          {error && <div className="toast-message" role="alert">{error}</div>}
        </div>
      )}

      {stage === "lobby" && snapshot?.room.status === "lobby" && (
        <GroupLobby
          busy={busy}
          connected={connected}
          error={error}
          onDraw={handleDraw}
          onReady={handleReady}
          onVeto={handleVeto}
          snapshot={snapshot}
          userId={userId}
        />
      )}

      {shouldAnimateResult && selectedFood && (
        <DrawAnimation finalFood={selectedFood} onComplete={finishDrawing} />
      )}

      {shouldShowResult && selectedFood && snapshot && (
        <GroupResult food={selectedFood} participantCount={snapshot.participants.length} />
      )}

      {showConfetti && <Confetti />}
    </>
  );
}
