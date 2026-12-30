// SOT Pathfinders - public family portal entry (student + parent side, frontend-only).
// Mounted at /pathfinders in App.jsx, outside the LMS auth shells. Backend wiring comes later.
import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import "./pathfinders.css";
import { useSmoothScroll } from "./motion/smooth-scroll.js";
import { PathfindersProvider } from "./state.jsx";
import PortalLayout from "./PortalLayout.jsx";
import Landing from "./Landing.jsx";
import Discover from "./Discover.jsx";
import Sessions from "./Sessions.jsx";

export default function PathfindersApp() {
  useSmoothScroll();
  return (
    <MotionConfig reducedMotion="user">
      <div className="pf-root">
        <PathfindersProvider>
        <PortalLayout>
          <Routes>
            <Route index element={<Landing />} />
            <Route path="discover" element={<Discover />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="*" element={<Navigate to="/pathfinders" replace />} />
          </Routes>
        </PortalLayout>
      </PathfindersProvider>
      </div>
    </MotionConfig>
  );
}
