import { EngagementProvider } from "../feed/EngagementProvider";
import { FeedbackProvider } from "../feed/FeedFeedback";
import { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";

import type { AuthSession } from "../../shared/types";
import { requestJson, userApiBaseUrl } from "../../api/httpClient";
import { logoutUser } from "./authenticationApi";

interface AuthContextValue {
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
  signOut: () => void;
}

const SESSION_KEY = "inkfig.auth-session";
const AuthContext = createContext<AuthContextValue | null>(null);

// A bootstrap request can finish a failed cookie refresh before React commits.
let expiredDuringStartup = false;
function rememberExpiry() { expiredDuringStartup = true; }

// Older saved sessions may still carry the former administrator grant.
function sessionWithCurrentAccess(session: AuthSession): AuthSession {
  if (session.role !== "admin" && session.role !== "system_administrator") return session;
  return { ...session, permissions: session.permissions.filter(code => code !== "reports.create" && code !== "works.upload") };
}

export function loadStartupSession() {
  window.addEventListener("inkfig:auth-expired", rememberExpiry, { once: true });
  return loadSession();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { language } = useI18n();
  const [session, setSessionState] = useState<AuthSession | null>(loadSession);
  useLayoutEffect(() => {
    function clearSession() {
      queryClient.clear();
      setSessionState(null);
    }
    function expire(event?: Event) {
      if (event instanceof CustomEvent && event.detail === "revoked" && localStorage.getItem(SESSION_KEY)) {
        // Clear the HttpOnly cookies too. Other tabs only clear their local state.
        void logoutUser().catch(() => undefined);
      }
      localStorage.removeItem(SESSION_KEY);
      clearSession();
    }
    function onStorage(event: StorageEvent) {
      if (event.key === SESSION_KEY && event.newValue === null && !localStorage.getItem(SESSION_KEY)) {
        clearSession();
      }
    }
    window.addEventListener("storage", onStorage);
    window.removeEventListener("inkfig:auth-expired", rememberExpiry);
    window.addEventListener("inkfig:auth-expired", expire);
    if (expiredDuringStartup) {
      expiredDuringStartup = false;
      expire();
    }
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("inkfig:auth-expired", expire);
    };
  }, [queryClient]);
  useLayoutEffect(() => {
    if (!session) return;
    const userId = session.userId;
    let request: AbortController | undefined;
    function refreshAccess() {
      request?.abort();
      const { signal } = request = new AbortController();
      void requestJson<{user_id:string;role:AuthSession["role"];permissions:string[]}>(
        userApiBaseUrl, "GET", "/admin/roles/access", {signal},
      ).then(({data}) => {
        if (signal.aborted || data.user_id !== userId || !session || !Array.isArray(data.permissions)) return;
        if (session.role === data.role && session.permissions.length === data.permissions.length &&
            data.permissions.every(code => session.permissions.includes(code))) return;
        const next = sessionWithCurrentAccess({...session, role:data.role, permissions:data.permissions});
        queryClient.clear();
        localStorage.setItem(SESSION_KEY, JSON.stringify(next));
        setSessionState(next);
      }).catch(() => { /* Current grants are enforced on every API call. Retry on reconnect. */ });
    }
    // A role without profile access cannot open the notification socket.
    const fallback = !session.permissions.includes("profile.read_own");
    if (fallback) refreshAccess();
    const timer = fallback ? window.setInterval(() => {
      if (document.visibilityState === "visible") refreshAccess();
    }, 60000) : undefined;
    window.addEventListener("inkfig:access-changed", refreshAccess);
    return () => {
      request?.abort();
      window.clearInterval(timer);
      window.removeEventListener("inkfig:access-changed", refreshAccess);
    };
  }, [queryClient, session]);
  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      setSession: (nextSession) => {
        queryClient.clear();
        const current = sessionWithCurrentAccess(nextSession);
        localStorage.setItem(SESSION_KEY, JSON.stringify(current));
        setSessionState(current);
      },
      signOut: () => {
        queryClient.clear();
        void logoutUser().catch(() => undefined);
        localStorage.removeItem(SESSION_KEY);
        setSessionState(null);
        navigate(`/${language}/login`, { replace: true });
      },
    }),
    [session, queryClient, language, navigate],
  );

  return <AuthContext.Provider value={value}>
    <EngagementProvider viewer={session?.userId}>
      <FeedbackProvider viewer={session?.userId}>{children}</FeedbackProvider>
    </EngagementProvider>
  </AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}

function loadSession(): AuthSession | null {
  if (import.meta.env.DEV && import.meta.env.MODE === "video-review") return {userId:"local-reviewer",email:"reviewer@example.test",fullName:"Local Reviewer",role:"user",permissions:["works.upload"]};
  const value = localStorage.getItem(SESSION_KEY);
  if (!value) return null;
  try {
    const stored = JSON.parse(value) as AuthSession;
    if (!stored.email || !stored.fullName || !stored.userId || !stored.role || !Array.isArray(stored.permissions)) throw new Error("Invalid session");
    const permissions = stored.permissions;
    const session = sessionWithCurrentAccess({
      email: stored.email, accountType: stored.accountType, fullName: stored.fullName, permissions,
      role: stored.role, userId: stored.userId,
    });
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}
