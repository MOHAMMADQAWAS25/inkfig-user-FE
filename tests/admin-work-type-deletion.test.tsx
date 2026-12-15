import { ActionSuccessFeedback } from "../src/features/layout/ActionSuccessFeedback";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AdminWorkTypesPage } from "../src/features/admin/AdminWorkTypesPage";
import { deleteWorkType, getWorkTypes } from "../src/features/works/worksApi";

const permissions = vi.hoisted(() => ({ current: ["work_types.create"] }));
vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => ({ session: { permissions: permissions.current } }) }));
vi.mock("../src/i18n/I18nProvider", () => ({ useI18n: () => ({ language: "en", t: (key: string) => key }) }));
vi.mock("../src/features/navigation/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("../src/features/works/worksApi", () => ({
  getWorkTypes: vi.fn(),
  createWorkType: vi.fn(), deleteWorkType: vi.fn().mockResolvedValue(undefined),
}));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getWorkTypes).mockResolvedValue([{ type_id: "old", code: "old", name_en: "Old category", name_ar: "Old category" }]);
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
});

it("requires confirmation before deleting a category with delete-only access", async () => {
  permissions.current = ["work_types.delete"];
  mount();
  expect(screen.queryByRole("button", { name: "admin.addCategory" })).toBeNull();
  fireEvent.click(await screen.findByRole("button", { name: "admin.deleteCategoryNamed" }));
  expect(deleteWorkType).not.toHaveBeenCalled();
  vi.mocked(getWorkTypes).mockResolvedValue([]);
  fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "admin.deleteCategory" }));
  await screen.findByText("admin.categoryDeleted");
  expect(deleteWorkType).toHaveBeenCalledWith("old");
  expect(screen.queryByText("Old category")).toBeNull();
});
