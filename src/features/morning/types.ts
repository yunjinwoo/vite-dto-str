export type MorningKind = "poem" | "quote";

export interface MorningWord {
  word: string;
  pron: string;
  meaning: string;
}

/** Supabase public.morning_entries 한 줄 */
export interface MorningEntry {
  entry_date: string; // YYYY-MM-DD (KST)
  kind: MorningKind;
  original: string;
  translation: string;
  source: string;
  words: MorningWord[];
  expression: string | null;
  example: string | null;
  memorize: string;
  action: string | null;
  question: string | null;
  raw_text: string | null;
  created_at: string;
}
