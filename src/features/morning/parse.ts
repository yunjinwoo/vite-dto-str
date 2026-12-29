import type { MorningKind, MorningWord } from "./types";

/** 저장 화면에서 쓰는 입력값 (표의 칸과 같아요) */
export interface MorningDraft {
  entry_date: string;
  kind: MorningKind;
  original: string;
  translation: string;
  source: string;
  words: MorningWord[];
  expression: string;
  example: string;
  memorize: string;
  action: string;
  question: string;
  raw_text: string;
}

const SECTION_MARKS = ["📚", "💡", "🗣", "🔁", "✍", "❓"] as const;
type Mark = (typeof SECTION_MARKS)[number];

const stripMd = (s: string) => s.replace(/\*\*|\*/g, "");
const hasHangul = (s: string) => /[가-힣]/.test(s);
const trimLines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .join("\n")
    .trim();

/** 섹션 첫 줄에서 "표현 하나:" 같은 이름을 떼고 내용만 남겨요. */
function sectionBody(block: string): string {
  const lines = block.split("\n");
  const first = lines[0];
  const rest = lines.slice(1).join("\n");
  const colon = first.indexOf(":");
  if (colon >= 0 && colon < 20) {
    return trimLines([first.slice(colon + 1), rest].filter(Boolean).join("\n"));
  }
  return trimLines(rest);
}

function parseWords(body: string): MorningWord[] {
  return body
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-·•*]|\d+\.)\s*/, "").trim())
    .filter((l) => l.includes("—"))
    .map((l) => {
      const [word = "", pron = "", ...meaning] = l.split("—").map((p) => p.trim());
      return { word, pron, meaning: meaning.join(" — ") };
    })
    .filter((w) => w.word);
}

/** "MM/DD"와 오늘 날짜로 연도를 정해요 (12월에 1월 기록을 붙여 넣는 경우까지). */
function guessDate(mmdd: string | undefined, today: string): string {
  if (!mmdd) return today;
  const [m, d] = mmdd.split("/").map(Number);
  const [ty, tm] = today.split("-").map(Number);
  let year = ty;
  if (m === 12 && tm === 1) year = ty - 1;
  if (m === 1 && tm === 12) year = ty + 1;
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** 아침 훈련 푸시 메시지 전체를 칸별로 나눠요. 못 찾은 칸은 빈칸으로 둬요. */
export function parseMorningMessage(text: string, today: string): MorningDraft {
  const raw = text.replace(/\r\n/g, "\n").trim();
  const clean = stripMd(raw);
  const lines = clean.split("\n");

  const header = lines[0] ?? "";
  const mmdd = header.match(/(\d{1,2}\/\d{1,2})/)?.[1];
  const entry_date = guessDate(mmdd, today);
  const day = Number(entry_date.slice(8, 10));

  // 섹션별로 나누기
  const sections: Partial<Record<Mark, string>> = {};
  let head: string[] = [];
  let current: Mark | null = null;
  let buf: string[] = [];
  for (const line of lines.slice(header.includes("아침 훈련") ? 1 : 0)) {
    const t = line.trim();
    const mark = SECTION_MARKS.find((m) => t.startsWith(m));
    if (mark) {
      if (current) sections[current] = buf.join("\n");
      current = mark;
      buf = [t.slice(mark.length).replace(/^\uFE0F/, "").trim()];
    } else if (current) {
      buf.push(line);
    } else {
      head.push(line);
    }
  }
  if (current) sections[current] = buf.join("\n");

  // 본문: 원문 / 번역 / 출처
  let original = "";
  let translation = "";
  let source = "";
  const headText = head.join("\n").trim();
  const numbered = /^\s*1\.\s/m.test(headText) && /^\s*2\.\s/m.test(headText);
  if (numbered) {
    const parts = headText.split(/^\s*(?=[123]\.\s)/m).map((p) => p.trim()).filter(Boolean);
    for (const p of parts) {
      const body = trimLines(p.replace(/^[123]\.\s*/, ""));
      if (p.startsWith("1.")) original = body.replace(/^"(.*)"$/s, "$1");
      else if (p.startsWith("2.")) translation = body;
      else if (p.startsWith("3.")) source = body;
    }
  } else {
    const blocks = headText.split(/\n\s*\n/).map(trimLines).filter(Boolean);
    for (const b of blocks) {
      if (/^[—–-]\s/.test(b)) source = b.replace(/^[—–-]\s*/, "");
      else if (!original && !hasHangul(b)) original = b.replace(/^"(.*)"$/s, "$1");
      else if (!translation && hasHangul(b)) translation = b;
    }
  }

  return {
    entry_date,
    kind: day % 2 === 1 ? "poem" : "quote",
    original,
    translation,
    source,
    words: parseWords(sections["📚"] ? sectionBody(sections["📚"]) || sections["📚"] : ""),
    expression: sections["💡"] ? sectionBody(sections["💡"]) : "",
    example: sections["🗣"] ? sectionBody(sections["🗣"]) : "",
    memorize: sections["🔁"] ? sectionBody(sections["🔁"]) : "",
    action: sections["✍"] ? sectionBody(sections["✍"]) : "",
    question: sections["❓"] ? sectionBody(sections["❓"]) : "",
    raw_text: raw,
  };
}
