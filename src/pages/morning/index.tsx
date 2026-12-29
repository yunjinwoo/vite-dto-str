import { Tab, Tabs } from "@mui/material";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Layout from "@widgets/Layout";
import Archive from "./Archive";
import Day from "./Day";
import Today from "./Today";
import Week from "./Week";
import Save from "./Save";
import Favorites from "./Favorites";

const TABS = [
  { value: "/morning", label: "오늘" },
  { value: "/morning/archive", label: "지난 기록" },
  { value: "/morning/week", label: "주간 복습" },
  { value: "/morning/favorites", label: "즐겨찾기" },
  { value: "/morning/save", label: "저장" },
];

const MorningRoutes = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = TABS.find((t) => t.value === pathname)?.value ?? (pathname.startsWith("/morning/day") ? "/morning/archive" : "/morning");

  return (
    <Layout title="아침 훈련">
      <Tabs value={current} onChange={(_, v) => navigate(v)} sx={{ mb: 3 }} variant="fullWidth">
        {TABS.map((t) => (
          <Tab key={t.value} value={t.value} label={t.label} />
        ))}
      </Tabs>
      <Routes>
        <Route index element={<Today />} />
        <Route path="archive" element={<Archive />} />
        <Route path="week" element={<Week />} />
        <Route path="favorites" element={<Favorites />} />
        <Route path="save" element={<Save />} />
        <Route path="day/:date" element={<Day />} />
      </Routes>
    </Layout>
  );
};

export default MorningRoutes;
