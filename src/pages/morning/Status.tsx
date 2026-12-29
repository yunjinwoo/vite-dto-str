import { Alert, Box, CircularProgress } from "@mui/material";

export function Loading() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
      <CircularProgress />
    </Box>
  );
}

export function LoadError() {
  return (
    <Alert severity="error">
      기록을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요. (무료 Supabase 프로젝트가 잠시 멈춰 있을 수도 있어요.)
    </Alert>
  );
}

export function Empty({ text }: { text: string }) {
  return <Alert severity="info">{text}</Alert>;
}
