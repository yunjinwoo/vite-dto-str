import { Button, Stack } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useEntry } from "@features/morning/api";
import { addDays, formatShort, todayKST } from "@features/morning/date";
import MorningCard from "./MorningCard";
import { Empty, LoadError, Loading } from "./Status";

export default function Day() {
  const { date = todayKST() } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useEntry(date);
  const prev = addDays(date, -1);
  const next = addDays(date, 1);

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between">
        <Button onClick={() => navigate(`/morning/day/${prev}`)}>← {formatShort(prev)}</Button>
        <Button disabled={next > todayKST()} onClick={() => navigate(`/morning/day/${next}`)}>
          {formatShort(next)} →
        </Button>
      </Stack>
      {isLoading && <Loading />}
      {isError && <LoadError />}
      {!isLoading && !isError && !data && <Empty text={`${formatShort(date)} 기록은 없어요.`} />}
      {data && <MorningCard entry={data} />}
    </Stack>
  );
}
