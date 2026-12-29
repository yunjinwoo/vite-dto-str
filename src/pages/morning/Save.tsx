import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { saveEntry, useEntry } from "@features/morning/api";
import { signIn, signOut, signUp, useIsEditor, useSession } from "@features/morning/auth";
import { formatShort, todayKST } from "@features/morning/date";
import { MorningDraft, parseMorningMessage } from "@features/morning/parse";
import { MorningEntry, MorningWord } from "@features/morning/types";
import MorningCard from "./MorningCard";
import { Loading } from "./Status";

/* ---------- 로그인 ---------- */
function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (kind: "in" | "up") => {
    setBusy(true);
    setMsg(null);
    const { data, error } = kind === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (error) return setMsg({ type: "error", text: error.message });
    if (kind === "up" && !data.session) {
      setMsg({ type: "success", text: "확인 메일을 보냈어요. 메일의 링크를 누른 뒤 여기서 로그인해 주세요." });
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 3, maxWidth: 420, mx: "auto" }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        저장하려면 로그인해 주세요
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        보는 건 누구나 되지만, 저장은 허락된 계정만 할 수 있어요.
      </Typography>
      <Stack spacing={2}>
        <TextField label="이메일" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField
          label="비밀번호"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run("in")}
        />
        {msg && <Alert severity={msg.type}>{msg.text}</Alert>}
        <Stack direction="row" spacing={1}>
          <Button variant="contained" disabled={busy || !email || !password} onClick={() => run("in")}>
            로그인
          </Button>
          <Button disabled={busy || !email || password.length < 6} onClick={() => run("up")}>
            계정 만들기
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

/* ---------- 입력 칸 ---------- */
const FIELDS: { key: keyof MorningDraft; label: string; rows: number }[] = [
  { key: "original", label: "영어 원문", rows: 4 },
  { key: "translation", label: "한국어 번역", rows: 4 },
  { key: "source", label: "출처 (작가·작품·연도)", rows: 1 },
  { key: "expression", label: "💡 표현 하나", rows: 3 },
  { key: "example", label: "🗣️ 따라 말하기", rows: 2 },
  { key: "memorize", label: "🔁 오늘 외울 한 줄", rows: 1 },
  { key: "action", label: "✍️ 오늘의 실천", rows: 2 },
  { key: "question", label: "❓ 저녁에 떠올릴 질문", rows: 2 },
];

const emptyWord: MorningWord = { word: "", pron: "", meaning: "" };

function Editor() {
  const queryClient = useQueryClient();
  const [pasted, setPasted] = useState("");
  const [draft, setDraft] = useState<MorningDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ type: "error" | "success"; text: string; date?: string } | null>(null);
  const existing = useEntry(draft?.entry_date ?? "");

  const split = () => {
    const d = parseMorningMessage(pasted, todayKST());
    while (d.words.length < 3) d.words.push({ ...emptyWord });
    setDraft(d);
    setResult(null);
  };

  const set = <K extends keyof MorningDraft>(key: K, value: MorningDraft[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  const setWord = (i: number, key: keyof MorningWord, value: string) =>
    setDraft((d) => {
      if (!d) return d;
      const words = d.words.map((w, j) => (j === i ? { ...w, [key]: value } : w));
      return { ...d, words };
    });

  const missing = draft
    ? (["entry_date", "original", "translation", "source", "memorize"] as const).filter((k) => !draft[k].trim())
    : [];

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    setResult(null);
    try {
      const words = draft.words.filter((w) => w.word.trim());
      const date = await saveEntry({ ...draft, words });
      await queryClient.invalidateQueries({ queryKey: ["morning"] });
      setResult({ type: "success", text: `${formatShort(date)} 기록을 저장했어요.`, date });
    } catch (e) {
      setResult({ type: "error", text: `저장하지 못했어요. ${(e as Error).message}` });
    } finally {
      setSaving(false);
    }
  };

  const preview: MorningEntry | null = draft
    ? {
        ...draft,
        words: draft.words.filter((w) => w.word.trim()),
        created_at: "",
      }
    : null;

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          1. 아침 훈련 메시지 붙여 넣기
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          "🌅 아침 훈련 · MM/DD"로 시작하는 메시지 전체를 붙여 넣고 나누기를 누르세요.
        </Typography>
        <TextField
          multiline
          minRows={6}
          fullWidth
          placeholder="🌅 아침 훈련 · 12/29 (화) ..."
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
        />
        <Button variant="contained" sx={{ mt: 2 }} disabled={!pasted.trim()} onClick={split}>
          나누기
        </Button>
      </Paper>

      {draft && (
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
            2. 칸 확인하고 고치기
          </Typography>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="날짜"
                type="date"
                value={draft.entry_date}
                onChange={(e) => set("entry_date", e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                select
                label="종류"
                value={draft.kind}
                onChange={(e) => set("kind", e.target.value as MorningDraft["kind"])}
                sx={{ minWidth: 120 }}
              >
                <MenuItem value="poem">시</MenuItem>
                <MenuItem value="quote">명언</MenuItem>
              </TextField>
            </Stack>

            {FIELDS.slice(0, 3).map((f) => (
              <TextField
                key={f.key}
                label={f.label}
                multiline={f.rows > 1}
                minRows={f.rows}
                value={draft[f.key] as string}
                onChange={(e) => set(f.key, e.target.value as never)}
              />
            ))}

            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                📚 오늘의 단어
              </Typography>
              <Stack spacing={1}>
                {draft.words.map((w, i) => (
                  <Stack key={i} direction="row" spacing={1}>
                    <TextField size="small" label="단어" value={w.word} onChange={(e) => setWord(i, "word", e.target.value)} />
                    <TextField size="small" label="발음" value={w.pron} onChange={(e) => setWord(i, "pron", e.target.value)} />
                    <TextField
                      size="small"
                      label="뜻"
                      fullWidth
                      value={w.meaning}
                      onChange={(e) => setWord(i, "meaning", e.target.value)}
                    />
                  </Stack>
                ))}
              </Stack>
            </Box>

            {FIELDS.slice(3).map((f) => (
              <TextField
                key={f.key}
                label={f.label}
                multiline={f.rows > 1}
                minRows={f.rows}
                value={draft[f.key] as string}
                onChange={(e) => set(f.key, e.target.value as never)}
              />
            ))}
          </Stack>
        </Paper>
      )}

      {preview && (
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            3. 미리 보기
          </Typography>
          <MorningCard entry={preview} hideFavorite />
        </Box>
      )}

      {draft && (
        <Stack spacing={1}>
          {existing.data && (
            <Alert severity="warning">
              {formatShort(draft.entry_date)} 기록이 이미 있어요. 저장하면 지금 내용으로 바뀌어요.
            </Alert>
          )}
          {missing.length > 0 && (
            <Alert severity="info">원문, 번역, 출처, 외울 한 줄, 날짜는 꼭 채워 주세요.</Alert>
          )}
          {result && (
            <Alert severity={result.type}>
              {result.text}{" "}
              {result.date && (
                <RouterLink to={`/morning/day/${result.date}`}>저장한 기록 보기</RouterLink>
              )}
            </Alert>
          )}
          <Box>
            <Button variant="contained" size="large" disabled={saving || missing.length > 0} onClick={save}>
              {existing.data ? "덮어쓰기" : "저장"}
            </Button>
          </Box>
        </Stack>
      )}
    </Stack>
  );
}

/* ---------- 화면 ---------- */
export default function Save() {
  const { session, ready } = useSession();
  const isEditor = useIsEditor(session?.user.id);

  if (!ready) return <Loading />;
  if (!session) return <LoginForm />;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={1}>
        <Typography variant="body2" color="text.secondary">
          {session.user.email}
        </Typography>
        <Button size="small" onClick={() => signOut()}>
          로그아웃
        </Button>
      </Stack>
      {isEditor.isLoading && <Loading />}
      {isEditor.data === false && (
        <Alert severity="info">이 계정은 아직 저장 권한이 없어요. 권한을 받은 뒤 새로고침해 주세요.</Alert>
      )}
      {isEditor.data && <Editor />}
    </Stack>
  );
}
