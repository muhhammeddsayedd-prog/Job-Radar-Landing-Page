import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@splinetool/viewer";
import App from "./App";
import "./styles.css";
import { captureFirstTouch } from "./lib/attribution";
import { initializeAnalytics, track } from "./lib/analytics";

captureFirstTouch();
initializeAnalytics();
if (window.location.pathname === "/") track("landing_page_viewed");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
