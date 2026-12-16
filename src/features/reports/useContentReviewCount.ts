import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthContext";
import { hasPermission } from "../../lib/permissions";
import { getPendingContentReviewCount } from "./contentReviewApi";

export function useContentReviewCount() {
  const { session } = useAuth();
  const enabled = Boolean(session && hasPermission(session.permissions, "reports.manage"));
  const query = useQuery({
    queryKey: ["content-review-count", session?.userId],
    queryFn: ({ signal }) => getPendingContentReviewCount(signal),
    enabled,
    staleTime: 30_000,
    refetchInterval: 30_000,
    retry: false,
  });
  return enabled ? query.data : undefined;
}
