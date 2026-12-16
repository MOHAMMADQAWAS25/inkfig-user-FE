import type { ApiErrorBody, ApiResult, HttpMethod } from "../shared/types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function requestJson<TData>(
  baseUrl: string,
  method: HttpMethod,
  path: string,
  options: { body?: unknown; signal?: AbortSignal } = {},
): Promise<ApiResult<TData>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const request: RequestInit = { method, headers, signal: options.signal, credentials: "include" };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    request.body = JSON.stringify(options.body);
  }

  const send = () => fetch(`${normalizeBaseUrl(baseUrl)}${path}`, request).catch(error => {
    if (error instanceof TypeError) throw new ApiError(0, "");
    throw error;
  });
  let response = await send();
  const authenticatedUserPath = path.startsWith("/profiles")
    || path.startsWith("/settings")
    || path.startsWith("/admin")
    || path.startsWith("/notifications")
    || path.startsWith("/search-history")
    || path.startsWith("/reports");
  if (
    response.status === 401
    && (normalizeBaseUrl(baseUrl) === normalizeBaseUrl(mainApiBaseUrl) || authenticatedUserPath)
    && await refreshSession()
  ) {
    response = await send();
  }
  let data: TData;
  try {
    data = await parseResponse<TData>(response);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new ApiError(response.ok ? 502 : response.status, "");
  }

  if (!response.ok) {
    const retryAfter = Number(response.headers.get("Retry-After"));
    throw new ApiError(response.status, getErrorMessage(data),
      Number.isSafeInteger(retryAfter) && retryAfter > 0 ? retryAfter : undefined);
  }

  return { data, status: response.status };
}

export const userApiBaseUrl = import.meta.env.VITE_USER_API_BASE_URL ?? "http://localhost:8001/api/v1";
export const mainApiBaseUrl = import.meta.env.VITE_MAIN_API_BASE_URL ?? "http://localhost:8000/api/v1";

let refreshRequest: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (refreshRequest) return refreshRequest;
  async function rotate() {
    const response = await fetch(`${normalizeBaseUrl(userApiBaseUrl)}/auth/refresh`, {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "include",
    });
    if (response.status === 401 || response.status === 403) {
      window.dispatchEvent(new Event("inkfig:auth-expired"));
    }
    return response.ok;
  }
  // Tabs share one rotating HttpOnly cookie. Never race to consume it.
  async function refreshAcrossTabs(): Promise<boolean> {
    if (navigator.locks) return await navigator.locks.request("inkfig:refresh", rotate);
    return rotate();
  }
  refreshRequest = refreshAcrossTabs().catch(() => false).finally(() => { refreshRequest = null; });
  return refreshRequest;
}

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

async function parseResponse<TData>(response: Response): Promise<TData> {
  const text = await response.text();
  return text ? (JSON.parse(text) as TData) : (null as TData);
}

function getErrorMessage(data: unknown): string {
  if (typeof data === "object" && data !== null && "detail" in data) {
    const detail = (data as ApiErrorBody).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail.flatMap(issue => {
        if (!issue || typeof issue.msg !== "string") return [];
        const field = Array.isArray(issue.loc) ? issue.loc.slice(1).join(".").replaceAll("_", " ") : "";
        return [field ? `${field}: ${issue.msg}` : issue.msg];
      }).join(". ");
    }
  }
  return "";
}
