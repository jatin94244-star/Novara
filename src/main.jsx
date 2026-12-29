import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import App from "./App";
import { NovaraProvider } from "./store/useNovaraStore";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <NovaraProvider>
        <App />
      </NovaraProvider>
    </MotionConfig>
  </React.StrictMode>
);
