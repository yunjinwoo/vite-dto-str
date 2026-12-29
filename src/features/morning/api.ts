import { supabase } from "@features/supabase";
import { useQuery } from "@tanstack/react-query";
import { MorningEntry } from "./types";

const TABLE = "morning_entries";

async function fetchLatest(): Promise<MorningEntry | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("entry_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as MorningEntry | null;
}

async function fetchByDate(date: string): Promise<MorningEntry | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("entry_date", date)
    .maybeSingle();
  if (error) throw error;
  return data as MorningEntry | null;
}

async function fetchRange(from: string, to: string): Promise<MorningEntry[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .gte("entry_date", from)
    .lte("entry_date", to)
    .order("entry_date", { ascending: true });
  if (error) throw error;
  return (data ?? []) as MorningEntry[];
}

async function fetchAll(): Promise<MorningEntry[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("entry_date", { ascending: false })
    .limit(400);
  if (error) throw error;
  return (data ?? []) as MorningEntry[];
}

export const useLatestEntry = () =>
  useQuery({ queryKey: ["morning", "latest"], queryFn: fetchLatest });

export const useEntry = (date: string) =>
  useQuery({ queryKey: ["morning", "date", date], queryFn: () => fetchByDate(date), enabled: !!date });

export const useEntriesInRange = (from: string, to: string) =>
  useQuery({ queryKey: ["morning", "range", from, to], queryFn: () => fetchRange(from, to) });

export const useAllEntries = () =>
  useQuery({ queryKey: ["morning", "all"], queryFn: fetchAll });

/** 로그인한 편집자만 저장할 수 있어요 (Supabase RLS 정책: morning_editors 에 있는 계정). */
export async function saveEntry(entry: Record<string, unknown>): Promise<string> {
  const { data, error } = await supabase
    .from(TABLE)
    .upsert(entry, { onConflict: "entry_date" })
    .select("entry_date")
    .single();
  if (error) throw error;
  return (data as { entry_date: string }).entry_date;
}
