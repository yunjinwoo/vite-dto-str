import { Chip, List, ListItemButton, ListItemText, Paper, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAllEntries } from "@features/morning/api";
import { formatShort } from "@features/morning/date";
import { Empty, LoadError, Loading } from "./Status";

export default function Archive() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useAllEntries();
  if (isLoading) return <Loading />;
  if (isError) return <LoadError />;
  if (!data || data.length === 0) return <Empty text="아직 쌓인 기록이 없어요." />;

  return (
    <Paper sx={{ borderRadius: 3 }}>
      <List disablePadding>
        {data.map((e, i) => (
          <ListItemButton
            key={e.entry_date}
            divider={i < data.length - 1}
            onClick={() => navigate(`/morning/day/${e.entry_date}`)}
            sx={{ py: 1.5 }}
          >
            <ListItemText
              primary={
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography sx={{ fontWeight: 600, minWidth: 84 }}>{formatShort(e.entry_date)}</Typography>
                  <Chip size="small" variant="outlined" label={e.kind === "poem" ? "시" : "명언"} />
                  <Typography noWrap sx={{ fontFamily: "Georgia, serif" }}>
                    {e.memorize}
                  </Typography>
                </Stack>
              }
              secondary={e.source}
              secondaryTypographyProps={{ noWrap: true, sx: { pl: { sm: "92px" } } }}
            />
          </ListItemButton>
        ))}
      </List>
    </Paper>
  );
}
