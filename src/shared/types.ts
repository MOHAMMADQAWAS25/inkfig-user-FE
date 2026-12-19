export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiResult<TData> {
  data: TData;
  status: number;
}

export interface ApiErrorBody {
  detail?: unknown;
}

export type AccountType = "student" | "teacher";

export interface AuthSession {
  accountType?: AccountType | null;
  email: string;
  fullName: string;
  permissions: string[];
  userId: string;
  role: "viewer" | "user" | "supervisor" | "admin" | "system_administrator" | `custom_${string}`;
}
