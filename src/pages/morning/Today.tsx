import { Alert, Stack } from "@mui/material";
import { useLatestEntry } from "@features/morning/api";
import { formatShort, todayKST } from "@features/morning/date";
import MorningCard from "./MorningCard";
import { Empty, LoadError, Loading } from "./Status";

export default function Today() {
  const { data, isLoading, isError } = useLatestEntry();
  if (isLoading) return <Loading />;
  if (isError) return <LoadError />;
  if (!data) return <Empty text="아직 쌓인 아침 훈련이 없어요. 내일 아침 6시 52분 뒤에 다시 와 주세요." />;

  const today = todayKST();
  return (
    <Stack spacing={2}>
      {data.entry_date !== today && (
        <Alert severity="info">
          오늘 아침 훈련은 아직 들어오지 않았어요. 가장 최근인 {formatShort(data.entry_date)} 기록을 보여 드려요.
        </Alert>
      )}
      <MorningCard entry={data} />
    </Stack>
  );
}
