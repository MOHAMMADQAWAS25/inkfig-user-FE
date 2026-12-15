import { describeActionError } from "../../api/describeActionError";
import type { TranslationKey } from "../../i18n/resources";
import { showActionError, showActionSuccess } from "./ActionSuccessFeedback";

const labels = {
  like: ["feedback.unliked", "feedback.liked", "feedback.likeFailed"],
  save: ["feedback.unsaved", "feedback.saved", "feedback.saveFailed"],
  follow: ["feedback.unfollowed", "feedback.followed", "feedback.followFailed"],
} as const;

// The caller owns the optimistic update and must still roll it back on failure.
export async function withInteractionFeedback(
  t: (key: TranslationKey) => string,
  kind: keyof typeof labels,
  enabled: boolean,
  request: Promise<void>,
) {
  try {
    await request;
  } catch (cause) {
    showActionError(describeActionError(cause, t, t(labels[kind][2])));
    throw cause;
  }
  showActionSuccess(t(labels[kind][enabled ? 1 : 0]));
}
