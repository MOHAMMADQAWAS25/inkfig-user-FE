import { expect, it } from "vitest";
import { canDeleteRole, groups, isRoleReadOnly, toggleGrant } from "../src/features/admin/roleCatalog";

it("locks Viewer even with an older catalog and leaves other roles editable", () => {
  expect(isRoleReadOnly({code:"viewer"})).toBe(true);
  expect(isRoleReadOnly({code:"viewer", read_only:false})).toBe(true);
  for (const code of ["user","supervisor","admin","system_administrator","custom_"+"a".repeat(32)]) {
    expect(isRoleReadOnly({code})).toBe(false);
  }
});

it("only offers deletion for server-approved custom roles", () => {
  const role = {code:"custom_"+"a".repeat(32),name:"Editors",grants:[],members:2};
  expect(canDeleteRole(role)).toBe(false);
  expect(canDeleteRole({...role,deletable:true})).toBe(true);
  for (const code of ["viewer","user","supervisor","admin","system_administrator","custom_admin"]) {
    expect(canDeleteRole({...role,code,deletable:true})).toBe(false);
  }
});

it("translates each current permission exactly once", () => {
  const codes = new Set<string>();
  for (const group of groups) for (const [code, en, ar] of group.items) {
    expect(codes.has(code)).toBe(false);
    codes.add(code);
    expect(en.trim()).toBeTruthy();
    expect(ar).toMatch(/[\u0600-\u06ff]/);
  }
  expect(codes.size).toBe(29);
});

it("adds required grants and drops dependents without mutating the original list", () => {
  const deps = {"users.profile.edit":["users.read"], "users.status.manage":["users.read"]};
  const original = ["works.like"];
  const edit = toggleGrant(original, "users.profile.edit", deps);
  expect(edit).toEqual(["works.like", "users.profile.edit", "users.read"]);
  const both = toggleGrant(edit, "users.status.manage", deps);
  expect(toggleGrant(both, "users.read", deps)).toEqual(["works.like"]);
  expect(original).toEqual(["works.like"]);
});

it("shows all nested grants and revokes the bundle when a prerequisite is removed", () => {
  const rules = {"system.manage":["users.verify","reports.manage"],"users.verify":["users.read"]};
  const grants = toggleGrant([], "system.manage", rules);
  expect(grants).toEqual(["system.manage","users.verify","users.read","reports.manage"]);
  expect(toggleGrant(grants, "users.read", rules)).toEqual(["reports.manage"]);
});
