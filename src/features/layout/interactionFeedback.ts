import { describeActionError } from "../../api/describeActionError";
import type { TranslationKey } from "../../i18n/resources";
import { showActionError } from "./ActionSuccessFeedback";

const failures = {
  like: { enable: "feedback.likeFailed", disable: "feedback.unlikeFailed" },
  save: { enable: "feedback.saveFailed", disable: "feedback.unsaveFailed" },
  follow: { enable: "feedback.followFailed", disable: "feedback.unfollowFailed" },
} as const;

// The caller owns the optimistic update and must still roll it back on failure.
export async function withInteractionFeedback(
  t: (key: TranslationKey) => string,
  kind: keyof typeof failures,
  enabled: boolean,
  request: Promise<void>,
) {
  try {
    await request;
  } catch (cause) {
    const action = t(failures[kind][enabled ? "enable" : "disable"]);
    const reason = describeActionError(cause, t, "");
    showActionError(reason ? action + " " + reason : action);
    throw cause;
  }
}
