import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useEntriesInRange } from "@features/morning/api";
import { addDays, formatShort, todayKST, weekStart } from "@features/morning/date";
import { Empty, LoadError, Loading } from "./Status";

export default function Week() {
  const [start, setStart] = useState(() => weekStart(todayKST()));
  const end = addDays(start, 6);
  const { data, isLoading, isError } = useEntriesInRange(start, end);
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const isThisWeek = start === weekStart(todayKST());

  const toggle = (key: string) => setShown((s) => ({ ...s, [key]: !s[key] }));

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Button onClick={() => setStart(addDays(start, -7))}>← 지난주</Button>
        <Typography sx={{ fontWeight: 600 }}>
          {formatShort(start)} ~ {formatShort(end)}
        </Typography>
        <Button disabled={isThisWeek} onClick={() => setStart(addDays(start, 7))}>
          다음 주 →
        </Button>
      </Stack>

      {isLoading && <Loading />}
      {isError && <LoadError />}
      {data && data.length === 0 && <Empty text="이 주에는 쌓인 기록이 없어요." />}

      {data && data.length > 0 && (
        <>
          <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
              📚 이번 주 단어
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              뜻을 먼저 떠올려 보고, 단어를 눌러 확인해 보세요.
            </Typography>
            <Stack spacing={2}>
              {data.map((e) => (
                <Box key={e.entry_date}>
                  <Typography variant="caption" color="text.secondary">
                    {formatShort(e.entry_date)}
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mt: 0.5 }}>
                    {e.words.map((w) => {
                      const key = `${e.entry_date}:${w.word}`;
                      return (
                        <Button
                          key={key}
                          variant={shown[key] ? "contained" : "outlined"}
                          size="small"
                          onClick={() => toggle(key)}
                          sx={{ textTransform: "none", borderRadius: 5 }}
                        >
                          {shown[key] ? `${w.word} · ${w.pron} · ${w.meaning}` : w.word}
                        </Button>
                      );
                    })}
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Paper>

          <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              🔁 이번 주 외울 한 줄
            </Typography>
            <Stack spacing={1.5}>
              {data.map((e) => (
                <Stack key={e.entry_date} direction="row" spacing={2} alignItems="baseline">
                  <Typography variant="caption" color="text.secondary" sx={{ minWidth: 64 }}>
                    {formatShort(e.entry_date)}
                  </Typography>
                  <Typography sx={{ fontFamily: "Georgia, serif", fontSize: 18 }}>{e.memorize}</Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </>
      )}
    </Stack>
  );
}
