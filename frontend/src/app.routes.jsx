import { Navigate, Route, Routes } from "react-router-dom";
import SocialPage from "./features/feed/pages/SocialPage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/social" element={<SocialPage />} />
      <Route path="/" element={<Navigate to="/social" replace />} />
      <Route path="*" element={<Navigate to="/social" replace />} />
    </Routes>
  );
}
