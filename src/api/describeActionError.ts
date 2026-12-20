import type { TranslationKey } from "../i18n/resources";
import { ApiError } from "./httpClient";

type Translate = (key: TranslationKey) => string;

export function isExhibitionDeletionBlocked(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409
    && [
      "Request removal from approved exhibitions before deleting this work.",
      "Use the exhibition submission controls to remove this artwork.",
      "This artwork is part of an exhibition. Open the exhibition and request deletion from your submission.",
    ].includes(error.message);
}

export function describeActionError(error: unknown, t: Translate, fallback: string): string {
  if (isExhibitionDeletionBlocked(error)) return t("errors.exhibitionDeletionBlocked");
  if (!(error instanceof ApiError)) return fallback;
  if (error.message.startsWith("Artwork images must not exceed 25 megapixels")) return t("works.resizeFailed");
  if (error.message === "Verify your university email to participate in this exhibition.") return t("participation.changed");
  if (error.message === "Your college is not eligible to submit work to this exhibition.") return t("exhibitions.collegeMismatch");
  if (error.message === "Only student accounts can participate in exhibitions.") return t("exhibitions.studentsOnly");
  if (error.message === "Change the artwork or at least one field before resubmitting.") return t("attempts.retryChange");
  if (error.message === "Only the latest rejected attempt can be resubmitted.") return t("attempts.retryUnavailable");
  if (error.message === "Could not copy the original. Retry or replace the file.") return t("attempts.retryCopy");
  if (error.message === "Replace the file to resubmit this artwork.") return t("attempts.retryReplace");
  if (error.message === "Public publishing is blocked for this account.") return t("blocks.publishingDenied");
  if (error.message === "Participation in all exhibitions is blocked for this account.") return t("blocks.participationDenied");
  if (error.message === "You cannot manage restrictions for this account.") return t("blocks.denied");
  if (error.status === 0) return t("errors.connection");
  if (error.status >= 500) return t("errors.service");
  if (error.status === 429) return t("errors.rateLimit");
  if (error.status === 401) return t("errors.session");
  if (error.status === 409 && ["This submission has already been reviewed.", "Only approved exhibition works can be removed.",
    "No pending deletion request was found."].includes(error.message)) return t("exhibitions.reviewConflict");
  if (error.status === 403) return t("errors.permission");
  if (error.status === 404) return t("errors.notFound");
  return error.message || fallback;
}

// Authentication has its own messages for credentials, codes and lockouts.
export function describeFormError(error: unknown, t: Translate, fallback: string): string {
  if (error instanceof ApiError && (error.status === 0 || error.status === 429 || error.status >= 500)) {
    return describeActionError(error, t, fallback);
  }
  return fallback;
}
