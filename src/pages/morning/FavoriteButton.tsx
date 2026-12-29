import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { IconButton, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSession } from "@features/morning/auth";
import { useFavoriteDates, useToggleFavorite } from "@features/morning/favorites";

/** 카드 오른쪽 위 별. 로그인 전에는 누르면 로그인 화면으로 가요. */
export default function FavoriteButton({ date }: { date: string }) {
  const navigate = useNavigate();
  const { session } = useSession();
  const favorites = useFavoriteDates(session?.user.id);
  const toggle = useToggleFavorite();
  const on = favorites.data?.has(date) ?? false;

  if (!session) {
    return (
      <Tooltip title="로그인하면 즐겨찾기할 수 있어요">
        <IconButton onClick={() => navigate("/morning/save")} aria-label="즐겨찾기">
          <StarBorderIcon />
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <Tooltip title={on ? "즐겨찾기에서 빼기" : "즐겨찾기에 넣기"}>
      <span>
        <IconButton
          aria-label="즐겨찾기"
          disabled={toggle.isPending || favorites.isLoading}
          onClick={() => toggle.mutate({ date, on: !on })}
          sx={{ color: on ? "#ffb300" : undefined }}
        >
          {on ? <StarIcon /> : <StarBorderIcon />}
        </IconButton>
      </span>
    </Tooltip>
  );
}
