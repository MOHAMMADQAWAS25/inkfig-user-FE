import type { ReportReason } from "./reportsApi";

export const userReportReasons: readonly ReportReason[] = ["impersonation", "harassment", "spam", "hate_speech", "other"];
export const workReportReasons: readonly ReportReason[] = ["harassment", "hate_speech", "explicit_content", "violence", "spam", "copyright", "impersonation", "other"];

export function reportFilterReasons(type: "all" | "work" | "user"): readonly ReportReason[] {
  if (type === "user") return userReportReasons;
  if (type === "work") return workReportReasons;
  return [...new Set([...workReportReasons, ...userReportReasons])];
}
