import { requestJson, userApiBaseUrl } from "../../api/httpClient";

export type ParticipationStatus = {
  exhibition_name: string;
  verified: boolean;
  masked_email: string;
  expires_in_seconds: number;
  resend_after_seconds: number;
};

export async function participation(
  exhibitionId: string, source: string | undefined, action: "status" | "send" | "verify",
  code?: string, signal?: AbortSignal,
): Promise<ParticipationStatus> {
  const result = await requestJson<ParticipationStatus>(userApiBaseUrl, "POST",
    "/settings/exhibitions/" + encodeURIComponent(exhibitionId) + "/participation",
    { body: { action, source_id: source, code }, signal });
  return result.data;
}
