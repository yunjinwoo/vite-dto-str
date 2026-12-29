import { Button, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSession } from "@features/morning/auth";
import { useFavoriteEntries } from "@features/morning/favorites";
import MorningCard from "./MorningCard";
import { Empty, LoadError, Loading } from "./Status";

export default function Favorites() {
  const navigate = useNavigate();
  const { session, ready } = useSession();
  const { data, isLoading, isError } = useFavoriteEntries(session?.user.id);

  if (!ready) return <Loading />;
  if (!session)
    return (
      <Stack spacing={2} alignItems="flex-start">
        <Empty text="즐겨찾기는 로그인한 계정별로 모여요." />
        <Button variant="contained" onClick={() => navigate("/morning/save")}>
          로그인하러 가기
        </Button>
      </Stack>
    );
  if (isLoading) return <Loading />;
  if (isError) return <LoadError />;
  if (!data || data.length === 0)
    return <Empty text="아직 즐겨찾기가 없어요. 마음에 드는 날 카드의 별을 눌러 보세요." />;

  return (
    <Stack spacing={3}>
      {data.map((e) => (
        <MorningCard key={e.entry_date} entry={e} />
      ))}
    </Stack>
  );
}
