// Standalone entry for the SOT Pathfinders portal.
// The portal's internal links are absolute under /pathfinders (mirroring how it mounts
// inside the LMS), so we mount it there and redirect the root path to it. This keeps the
// copied portal code byte-identical to the LMS source - no path rewrites needed.
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PathfindersApp from "./PathfindersApp.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/pathfinders/*" element={<PathfindersApp />} />
        <Route path="*" element={<Navigate to="/pathfinders" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
