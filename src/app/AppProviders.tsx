import { GuestSignInDialog } from "../features/auth/GuestSignInDialog";
import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider } from "../features/auth/AuthContext";
import { I18nProvider } from "../i18n/I18nProvider";
import { ThemeProvider } from "../theme/ThemeProvider";
import { VideoUploadProvider } from "../features/works/VideoUploadProvider";
import { LiveNotifications } from "../features/notifications/LiveNotifications";
import { ActionSuccessFeedback } from "../features/layout/ActionSuccessFeedback";

interface AppProvidersProps {
  children: ReactNode;
  client?: QueryClient;
}

export function createAppClient() {
  return new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });
}

export function AppProviders({ children, client }: AppProvidersProps) {
  const [queryClient] = useState(() => client ?? createAppClient());
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <VideoUploadProvider>{children}</VideoUploadProvider>
            <LiveNotifications />
            <GuestSignInDialog />
          </AuthProvider>
          <ActionSuccessFeedback />
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
