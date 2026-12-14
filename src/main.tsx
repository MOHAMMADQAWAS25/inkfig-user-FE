import { primeHomeFeed } from "./features/feed/useInfiniteFeed";
import { loadStartupSession } from "./features/auth/AuthContext";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AppProviders, createAppClient } from "./app/AppProviders";
import { AppRouter } from "./app/AppRouter";
import "./styles.css";

const root = document.getElementById("root");

if (root === null) {
  throw new Error("Root element was not found.");
}

const client = createAppClient();
void primeHomeFeed(client, loadStartupSession(), new URL(window.location.href));

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders client={client}>
        <AppRouter />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
);
