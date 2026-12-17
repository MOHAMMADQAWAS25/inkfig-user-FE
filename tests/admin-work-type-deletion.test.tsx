import { ActionSuccessFeedback } from "../src/features/layout/ActionSuccessFeedback";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AdminWorkTypesPage } from "../src/features/admin/AdminWorkTypesPage";
import { ApiError } from "../src/api/httpClient";
import { deleteWorkType, deleteWorkTypeGroup, getWorkTypeGroups, refreshWorkTypes, editWorkType } from "../src/features/works/worksApi";

const group = { group_id: "group", name_en: "Group", name_ar: "مجموعة", position: 0 };
const nextGroup = { ...group, group_id: "next", name_en: "New group", position: 1 };
const permissions = vi.hoisted(() => ({ current: ["work_types.create"] }));
vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => ({ session: { permissions: permissions.current } }) }));
vi.mock("../src/i18n/I18nProvider", () => ({ useI18n: () => ({ language: "en", t: (key: string) => key }) }));
vi.mock("../src/features/navigation/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("../src/features/works/worksApi", () => ({
  refreshWorkTypes: vi.fn(),
  deleteWorkTypeGroup: vi.fn(),
  getWorkTypeGroups: vi.fn(async () => [group, nextGroup]),
  editWorkType: vi.fn(),
  createWorkType: vi.fn(), deleteWorkType: vi.fn().mockResolvedValue(undefined),
}));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(refreshWorkTypes).mockResolvedValue([{ type_id: "old", code: "old", name_en: "Old category", name_ar: "Old category", group }]);
});

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter><ActionSuccessFeedback /><AdminWorkTypesPage /></MemoryRouter></QueryClientProvider>);
}

it("hides delete for create-only access", async () => {
  permissions.current = ["work_types.create"];
  mount();
  await screen.findByText("Old category", { selector: 'bdi[dir="ltr"]' });
  expect(screen.queryByRole("button", { name: "admin.deleteCategoryNamed" })).toBeNull();
  expect(screen.queryByRole("button", { name: "admin.editCategory" })).toBeNull();
});

it("keeps a category action available when a touch moves focus away", async () => {
  permissions.current = ["work_types.edit"];
  const { container } = mount();
  const dialog = container.querySelector("dialog")!;
  dialog.showModal = () => dialog.setAttribute("open", "");
  const trigger = await screen.findByLabelText(/admin.categoryActions.*Old category/);
  fireEvent.click(trigger);
  const edit = screen.getByRole("button", { name: "admin.editCategory" });
  fireEvent.pointerDown(edit, { pointerType: "touch" });
  fireEvent.blur(trigger, { relatedTarget: null });
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(edit);
  expect(dialog.open).toBe(true);
  expect(document.documentElement.style.overflow).toBe("hidden");
  fireEvent(dialog, new Event("close"));
  expect(document.documentElement.style.overflow).toBe("");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
});

it("prefills and saves both names with edit-only access", async () => {
  permissions.current = ["work_types.edit"];
  const updated = { type_id: "old", code: "old", name_en: "New category", name_ar: "تصنيف جديد" };
  vi.mocked(editWorkType).mockResolvedValue(updated);
  const { container } = mount();
  const dialog = container.querySelector("dialog")!;
  dialog.showModal = () => dialog.setAttribute("open", "");
  dialog.close = () => dialog.removeAttribute("open");
  fireEvent.click(await screen.findByLabelText("admin.categoryActions · Old category"));
  fireEvent.click(await screen.findByRole("button", { name: "admin.editCategory" }));
  expect(screen.queryByRole("button", { name: "admin.addCategory" })).toBeNull();
  expect(screen.queryByRole("button", { name: "admin.deleteCategoryNamed" })).toBeNull();
  const english = screen.getByLabelText<HTMLInputElement>("admin.categoryEnglish");
  const arabic = screen.getByLabelText<HTMLInputElement>("admin.categoryArabic");
  expect(english.value).toBe("Old category");
  expect(arabic.value).toBe("Old category");
  fireEvent.change(english, { target: { value: updated.name_en } });
  fireEvent.change(arabic, { target: { value: updated.name_ar } });
  vi.mocked(refreshWorkTypes).mockResolvedValue([updated]);
  fireEvent.click(screen.getByRole("button", { name: "admin.saveCategory" }));
  expect(await screen.findByText(updated.name_en)).toBeTruthy();
  expect(editWorkType).toHaveBeenCalledWith("old", updated.name_en, updated.name_ar, group.group_id);
});

it("saves a different category group when the editor has group management access", async () => {
  permissions.current = ["work_types.edit", "work_type_groups.manage"];
  const updated = { type_id: "old", code: "old", name_en: "Old category", name_ar: "Old category", group: nextGroup };
  vi.mocked(editWorkType).mockResolvedValue(updated);
  const { container } = mount();
  const dialog = container.querySelector("dialog")!;
  dialog.showModal = () => dialog.setAttribute("open", "");
  dialog.close = () => dialog.removeAttribute("open");
  await screen.findByRole("button", { name: "New group" });
  fireEvent.click(await screen.findByLabelText("admin.categoryActions · Old category"));
  fireEvent.click(await screen.findByRole("button", { name: "admin.moveCategory" }));
  const select = within(dialog).getByLabelText<HTMLSelectElement>("admin.categoryGroup");
  expect(select.required).toBe(true);
  expect(select.value).toBe(group.group_id);
  fireEvent.change(select, { target: { value: nextGroup.group_id } });
  vi.mocked(refreshWorkTypes).mockResolvedValue([updated]);
  fireEvent.click(within(dialog).getByRole("button", { name: "admin.saveCategory" }));
  await screen.findByText("admin.categoryUpdated");
  expect(editWorkType).toHaveBeenCalledWith("old", updated.name_en, updated.name_ar, nextGroup.group_id);
});

it("requires confirmation before deleting a category with delete-only access", async () => {
  permissions.current = ["work_types.delete"];
  mount();
  expect(screen.queryByRole("button", { name: "admin.addCategory" })).toBeNull();
  fireEvent.click(await screen.findByLabelText("admin.categoryActions · Old category"));
  fireEvent.click(await screen.findByRole("button", { name: "admin.deleteCategoryNamed" }));
  expect(deleteWorkType).not.toHaveBeenCalled();
  expect(document.documentElement.style.overflow).toBe("hidden");
  vi.mocked(refreshWorkTypes).mockResolvedValue([]);
  fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "admin.deleteCategory" }));
  await screen.findByText("admin.categoryDeleted");
  expect(deleteWorkType).toHaveBeenCalledWith("old");
  expect(screen.queryByText("Old category")).toBeNull();
});

it("closes the group editor only when the backdrop is clicked", async () => {
  permissions.current = ["work_type_groups.manage"];
  const { container } = mount();
  const dialog = container.querySelector("dialog")!;
  dialog.showModal = () => dialog.setAttribute("open", "");
  dialog.close = () => dialog.removeAttribute("open");
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(30, 100, 300, 400));
  fireEvent.click(await screen.findByRole("button", { name: "New group" }));
  fireEvent.click(dialog, { clientX: 45, clientY: 120 });
  expect(dialog.open).toBe(true);
  fireEvent.click(dialog, { clientX: 10, clientY: 120 });
  expect(dialog.open).toBe(false);
});

async function openGroupDeletion() {
  permissions.current = ["work_type_groups.manage"];
  const { container } = mount();
  const dialog = container.querySelector("dialog")!;
  dialog.showModal = () => dialog.setAttribute("open", "");
  dialog.close = () => dialog.removeAttribute("open");
  fireEvent.click(await screen.findByRole("button", { name: "New group" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "admin.deleteCategoryGroup" }));
  expect(deleteWorkTypeGroup).not.toHaveBeenCalled();
  return within(screen.getByRole("alertdialog")).getByRole("button", { name: "admin.deleteCategoryGroup" });
}

it("removes only the confirmed empty group and keeps categories", async () => {
  const confirm = await openGroupDeletion();
  vi.mocked(deleteWorkTypeGroup).mockResolvedValueOnce(undefined);
  vi.mocked(getWorkTypeGroups).mockResolvedValueOnce([group]);
  fireEvent.click(confirm);
  await screen.findByText("admin.categoryGroupDeleted");
  expect(deleteWorkTypeGroup).toHaveBeenCalledExactlyOnceWith(nextGroup.group_id);
  expect(screen.queryByRole("button", { name: "New group" })).toBeNull();
  expect(screen.getByText("Old category", { selector: 'bdi[dir="ltr"]' })).toBeTruthy();
  expect(deleteWorkType).not.toHaveBeenCalled();
});

it.each([[409, "admin.categoryGroupNotEmpty"], [404, "admin.categoryGroupMissing"]] as const)(
  "refreshes both lists on group deletion conflict %i", async (status, message) => {
    const confirm = await openGroupDeletion();
    vi.mocked(deleteWorkTypeGroup).mockRejectedValueOnce(new ApiError(status, ""));
    fireEvent.click(confirm);
    await screen.findByText(message);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(getWorkTypeGroups).toHaveBeenCalledTimes(2);
    expect(refreshWorkTypes).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("admin.categoryGroupDeleted")).toBeNull();
  },
);
