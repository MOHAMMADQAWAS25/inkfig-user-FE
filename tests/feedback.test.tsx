import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { describeFormError } from "../src/api/describeActionError";
import { ApiError } from "../src/api/httpClient";
import { ActionSuccessFeedback } from "../src/features/layout/ActionSuccessFeedback";
import { withInteractionFeedback } from "../src/features/layout/interactionFeedback";
import { LoadError } from "../src/features/layout/LoadError";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { translations, type TranslationKey } from "../src/i18n/resources";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

for (const lang of ["en", "ar"] as const) {
  const t = (key: TranslationKey) => translations[lang][key];

  it(lang + " keeps action errors for six seconds, propagates failures for rollback and clears successes after two", async () => {
    vi.useFakeTimers();
    render(<ActionSuccessFeedback/>);
    const failure = new ApiError(0, "");
    await act(async () => {
      await expect(withInteractionFeedback(t, "like", true, Promise.reject(failure))).rejects.toBe(failure);
    });
    act(() => vi.advanceTimersByTime(5999));
    expect(screen.getByRole("alert").textContent).toBe(t("errors.connection"));
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole("alert")).toBeNull();
    await act(async () => { await withInteractionFeedback(t, "save", true, Promise.resolve()); });
    act(() => vi.advanceTimersByTime(1999));
    expect(screen.getByRole("status").textContent).toBe(t("feedback.saved"));
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it(lang + " distinguishes authentication failures from network, outage and rate limit errors", () => {
    const message = (status: number) => describeFormError(new ApiError(status, ""), t, "credentials");
    expect(message(401)).toBe("credentials");
    expect(message(0)).toBe(t("errors.connection"));
    expect(message(503)).toBe(t("errors.service"));
    expect(message(429)).toBe(t("errors.rateLimit"));
  });

  it(lang + " provides a localized retry and disables it during a pending request", () => {
    const retry = vi.fn();
    const view = (busy: boolean) => <MemoryRouter initialEntries={["/" + lang + "/"]}><I18nProvider>
      <LoadError message={t("errors.connection")} retry={retry} busy={busy}/>
    </I18nProvider></MemoryRouter>;
    const { rerender } = render(view(false));
    const button = screen.getByRole("button", { name: t("feed.retry") });
    fireEvent.click(button);
    rerender(view(true));
    fireEvent.click(button);
    expect(retry).toHaveBeenCalledTimes(1);
  });
}
