import React, { StrictMode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ParticipationGate } from "../src/features/exhibitions/ParticipationGate";
import { I18nProvider } from "../src/i18n/I18nProvider";

const fetchMock = vi.fn();
const state = { exhibition_name: "Spring", masked_email: "12****78@students.hebron.edu",
  expires_in_seconds: 0, resend_after_seconds: 0, verified: false };
function mount() {
  render(<StrictMode><MemoryRouter initialEntries={["/en/upload"]}><I18nProvider>
    <ParticipationGate exhibition="event" source="rejected">{name => <p>Upload for {name}</p>}</ParticipationGate>
  </I18nProvider></MemoryRouter></StrictMode>);
}
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true, value(this: HTMLDialogElement) { this.open = true; },
  });
});
afterEach(() => { cleanup(); Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal"); vi.restoreAllMocks(); vi.unstubAllGlobals(); fetchMock.mockReset(); });

it.each(["college","closed","blocked","capacity","resubmission"])("never offers a code when denied for %s", async detail => {
  fetchMock.mockResolvedValueOnce(Response.json({ detail }, { status: 403 }));
  mount();
  await screen.findByRole("link");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByText(/Upload for/)).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({action:"status",source_id:"rejected"});
});

it("opens an already verified exhibition without sending a code", async () => {
  fetchMock.mockResolvedValueOnce(Response.json({...state,verified:true}));
  mount();
  await screen.findByText("Upload for Spring");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("sends on request only, supports Arabic digits, and waits for confirmation", async () => {
  fetchMock.mockResolvedValueOnce(Response.json(state))
    .mockResolvedValueOnce(Response.json({...state,expires_in_seconds:600,resend_after_seconds:60}))
    .mockResolvedValueOnce(Response.json({...state,verified:true}));
  mount();
  const send = await screen.findByRole("button",{name:"Send verification code"});
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fireEvent.click(send);
  const input = await screen.findByRole("textbox");
  expect((screen.getByRole("button",{name:/Resend code/}) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.queryByText("Upload for Spring")).toBeNull();
  fireEvent.change(input,{target:{value:"١٢٣٤٥٦"}});
  fireEvent.click(screen.getByRole("button",{name:"Verify and continue"}));
  await screen.findByText("Upload for Spring");
  expect(fetchMock.mock.calls.map(([,init]) => JSON.parse(init.body))).toEqual([
    {action:"status",source_id:"rejected"}, {action:"send",source_id:"rejected"},
    {action:"verify",code:"123456",source_id:"rejected"}
  ]);
});

it("removes the prompt if eligibility changes before sending", async () => {
  fetchMock.mockResolvedValueOnce(Response.json(state))
    .mockResolvedValueOnce(Response.json({detail:"blocked"},{status:403}));
  mount();
  fireEvent.click(await screen.findByRole("button",{name:"Send verification code"}));
  await screen.findByText(/blocked from submitting/);
  expect(screen.queryByRole("dialog")).toBeNull();
});
