import { expect, it } from "vitest";
import { isBackupEmail, isStudent, universityAccountType } from "../src/features/auth/universityEmail";

it("classifies the two primary university domains independently of roles", () => {
  expect(universityAccountType(" 00000001@STUDENTS.HEBRON.EDU ")).toBe("student");
  expect(universityAccountType("Teacher.Name@HEBRON.EDU")).toBe("teacher");
  expect(universityAccountType("12345678@hebron.edu")).toBe("teacher");
  expect(universityAccountType("a".repeat(64) + "@hebron.edu")).toBe("teacher");
});

it.each(["1234567@students.hebron.edu", "١٢٣٤٥٦٧٨@students.hebron.edu",
  "teacher@students.hebron.edu", "12345678@students.hebron.edu.invalid", "a..b@hebron.edu",
  "a.@hebron.edu", ".a@hebron.edu", "K@hebron.edu", "a".repeat(65) + "@hebron.edu",
  "student@gmail.com", "invalid@@hebron.edu", undefined])("rejects %s for participation", email => {
  expect(universityAccountType(email)).toBeNull();
});

it("validates backup addresses separately", () => {
  expect(isBackupEmail("First.Last@gmail.com")).toBe(true);
  for (const email of [".a@gmail.com", "a..b@gmail.com", "a.@gmail.com", "12345678@students.hebron.edu"]) {
    expect(isBackupEmail(email)).toBe(false);
  }
});

it("uses the server type and supports a pre-existing student session", () => {
  const old = {userId: "user", role: "user" as const, email: "00000001@students.hebron.edu", fullName: "Artist", permissions: []};
  expect(isStudent(old)).toBe(true);
  expect(isStudent({...old, accountType: "teacher"})).toBe(false);
  expect(isStudent({...old, accountType: null})).toBe(false);
  expect(isStudent(null)).toBe(false);
});
