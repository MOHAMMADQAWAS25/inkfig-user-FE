import type { AccountType, AuthSession } from "../../shared/types";

const STUDENT_EMAIL = /^\d{8}@students\.hebron\.edu$/i;
const STAFF_EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@hebron\.edu$/i;

// Signup preview. The server validates the same formats independently.
export function universityAccountType(email?: string): AccountType | null {
  const address = email?.trim();
  if (!address || /[^\x21-\x7e]/.test(address)) return null;
  if (STUDENT_EMAIL.test(address)) return "student";
  if (address.startsWith(".") || address.includes("..") || address.includes(".@")) return null;
  return STAFF_EMAIL.test(address) ? "teacher" : null;
}

export function isStudent(session?: AuthSession | null) {
  // Older saved sessions only have the primary address.
  const type = session?.accountType === undefined ? universityAccountType(session?.email) : session.accountType;
  return type === "student";
}

export function isBackupEmail(email: string) {
  const address = email.trim();
  return /^[a-z0-9][a-z0-9.]{0,63}@gmail\.com$/i.test(address)
    && !address.includes("..") && !address.includes(".@");
}
