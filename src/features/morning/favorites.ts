import { supabase } from "@features/supabase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MorningEntry } from "./types";

/** 내 즐겨찾기 날짜 목록 (로그인했을 때만) */
export function useFavoriteDates(userId: string | undefined) {
  return useQuery({
    queryKey: ["morning", "favorites", "dates", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("morning_favorites").select("entry_date");
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.entry_date as string));
    },
  });
}

/** 내 즐겨찾기 기록 전체 (최근에 넣은 순) */
export function useFavoriteEntries(userId: string | undefined) {
  return useQuery({
    queryKey: ["morning", "favorites", "entries", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("morning_favorites")
        .select("created_at, morning_entries(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? [])
        .map((r) => (r as unknown as { morning_entries: MorningEntry | null }).morning_entries)
        .filter((e): e is MorningEntry => !!e);
    },
  });
}

/** 별 버튼: 있으면 빼고, 없으면 넣어요. */
export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ date, on }: { date: string; on: boolean }) => {
      const q = on
        ? supabase.from("morning_favorites").insert({ entry_date: date })
        : supabase.from("morning_favorites").delete().eq("entry_date", date);
      const { error } = await q;
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["morning", "favorites"] }),
  });
}
