// index.css first so Tailwind utilities load before the portal's scoped .pf-* styles.
import "./index.css";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
