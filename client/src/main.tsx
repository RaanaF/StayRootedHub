import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setupPWA } from "./lib/pwa";

// Initialize PWA features
setupPWA();

createRoot(document.getElementById("root")!).render(<App />);
