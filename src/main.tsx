// Iterator helpers (ES2025) for Safari < 18.4, Chrome < 122 and Firefox < 131.
import "core-js/es/iterator";
// Map.groupBy (ES2024) for Safari < 17.4 and Chrome < 117.
import "core-js/es/map/group-by";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@/index.css";

import App from "@/components/App";
import "@/fonts";
import { installCapitalSharpS } from "@/utils/capitalSharpS";
import { invariant } from "@/utils/invariant";

const root = document.getElementById("root");
invariant(root, "Root element missing");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Uppercase German text uses "ẞ" instead of "SS".
installCapitalSharpS(root);
