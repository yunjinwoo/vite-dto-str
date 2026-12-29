import { Box, Chip, Divider, Paper, Stack, Typography } from "@mui/material";
import { formatLong } from "@features/morning/date";
import { MorningEntry } from "@features/morning/types";
import FavoriteButton from "./FavoriteButton";

const serif = '"Georgia", "Times New Roman", "Nanum Myeongjo", serif';

function Section({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
        {icon} {label}
      </Typography>
      <Typography component="div" variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
        {children}
      </Typography>
    </Box>
  );
}

export default function MorningCard({ entry, hideFavorite = false }: { entry: MorningEntry; hideFavorite?: boolean }) {
  return (
    <Paper sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }} elevation={1}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1 }}>
          🌅 {formatLong(entry.entry_date)}
        </Typography>
        <Chip
          size="small"
          label={entry.kind === "poem" ? "시" : "명언"}
          color={entry.kind === "poem" ? "secondary" : "primary"}
          variant="outlined"
        />
        <Box sx={{ flexGrow: 1 }} />
        {!hideFavorite && <FavoriteButton date={entry.entry_date} />}
      </Stack>

      <Typography
        sx={{ fontFamily: serif, fontSize: { xs: 20, sm: 24 }, lineHeight: 1.6, whiteSpace: "pre-wrap" }}
      >
        {entry.original}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1.5, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
        {entry.translation}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, fontStyle: "italic" }}>
        — {entry.source}
      </Typography>

      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 2,
          backgroundColor: "#fff8e1",
          borderLeft: "4px solid #ffb300",
        }}
      >
        <Typography variant="subtitle2" color="text.secondary">
          🔁 오늘 외울 한 줄
        </Typography>
        <Typography sx={{ fontFamily: serif, fontSize: 20, mt: 0.5 }}>{entry.memorize}</Typography>
      </Box>

      <Divider sx={{ my: 3 }} />

      <Stack spacing={2.5}>
        {entry.words?.length > 0 && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              📚 오늘의 단어
            </Typography>
            <Stack spacing={1}>
              {entry.words.map((w) => (
                <Stack key={w.word} direction="row" spacing={1.5} alignItems="baseline" flexWrap="wrap">
                  <Typography sx={{ fontWeight: 600, minWidth: 96 }}>{w.word}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {w.pron}
                  </Typography>
                  <Typography variant="body2">{w.meaning}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}
        {entry.expression && <Section icon="💡" label="표현 하나">{entry.expression}</Section>}
        {entry.example && <Section icon="🗣️" label="따라 말하기">{entry.example}</Section>}
        {entry.action && <Section icon="✍️" label="오늘의 실천">{entry.action}</Section>}
        {entry.question && <Section icon="❓" label="저녁에 떠올릴 질문">{entry.question}</Section>}
      </Stack>
    </Paper>
  );
}
