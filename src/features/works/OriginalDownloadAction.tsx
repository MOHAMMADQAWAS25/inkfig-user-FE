import { showActionError } from "../layout/ActionSuccessFeedback";
import { describeFormError } from "../../api/describeActionError";
import { Download } from "lucide-react";
import { useState } from "react";
import type { TranslationKey } from "../../i18n/resources";
import { getOriginalDownload } from "./worksApi";

export function OriginalDownloadAction({ workId, t }: { workId: string; t: (key: TranslationKey) => string }) {
  const [state, setState] = useState<"idle" | "loading">("idle");

  async function download() {
    setState("loading");
    try {
      const url = await getOriginalDownload(workId);
      const link = document.createElement("a");
      link.href = url;
      link.referrerPolicy = "no-referrer";
      document.body.append(link);
      link.click();
      link.remove();
      setState("idle");
    } catch (cause) {
      setState("idle");
      showActionError(describeFormError(cause, t, t("works.downloadFailed")));
    }
  }

  return <>
    <button type="button" disabled={state === "loading"} onClick={() => void download()}>
      <Download size={16} aria-hidden="true" />
      {t(state === "loading" ? "works.preparingDownload" : "works.downloadOriginal")}
    </button>

  </>;
}

