import { requestJson, userApiBaseUrl } from "../../api/httpClient";
import type { AuthSession } from "../../shared/types";
import type { ProfileSettings } from "../settings/settingsApi";

export type AccountState = "active" | "admin_suspended" | "self_deactivated" | "unverified";
export type Restrictions = {
  can_report: boolean;
  can_participate: boolean;
  account_state?: AccountState;
  role: AuthSession["role"];
  is_active: boolean;
  publishing_blocked: boolean;
  participation_blocked: boolean;
  deadlines?: Record<string, string | null>;
  participation_full?: boolean;
  participation_reason?: string | null;
  reporting_blocked: boolean;
};

export async function getRestrictions(id: string, signal: AbortSignal) {
  return (await requestJson<Restrictions>(userApiBaseUrl, "GET", `/admin/users/${id}/restrictions`, { signal })).data;
}

export async function setRestriction(id: string, scope: "publishing" | "participation", blocked: boolean, reason?: string, level?: "participation" | "full", duration_hours?: number) {
  await requestJson(userApiBaseUrl, "PUT", `/admin/users/${id}/restrictions`, { body: { scope, blocked, reason, level, duration_hours: duration_hours ?? null } });
}

export type ManagedProfile = Pick<ProfileSettings, "college" | "full_name" | "phone_number" | "gender" | "date_of_birth">;

export async function getManagedProfile(id: string, signal: AbortSignal) {
  return (await requestJson<ManagedProfile>(userApiBaseUrl, "GET", `/admin/users/${id}/profile`, { signal })).data;
}

export async function updateManagedProfile(id: string, body: ManagedProfile) {
  return (await requestJson<ManagedProfile>(userApiBaseUrl, "PUT", `/admin/users/${id}/profile`, { body })).data;
}

export interface ManagedUser { account_state?:AccountState; user_id:string; email:string; full_name:string; role:AuthSession["role"]; is_active:boolean; avatar_url?:string|null }
export interface ManagedUserPage {items:ManagedUser[];next_cursor:number|null;total:number;summary:{total:number;active:number;administrators:number}}
export type ManagedUserFilters={limit?:number;query?:string;role?:AuthSession["role"];isActive?:boolean};
export async function getManagedUsersPage(cursor=0,filters:ManagedUserFilters={},signal?:AbortSignal){const query=new URLSearchParams({limit:String(filters.limit??10),cursor:String(cursor)});if(filters.query?.trim())query.set("query",filters.query.trim());if(filters.role)query.set("role",filters.role);if(filters.isActive!==undefined)query.set("is_active",String(filters.isActive));return (await requestJson<ManagedUserPage>(userApiBaseUrl,"GET",`/admin/users?${query.toString()}`,{signal})).data;}
export async function setManagedUserRole(userId:string,role:AuthSession["role"]){return (await requestJson<ManagedUser>(userApiBaseUrl,"PATCH",`/admin/users/${userId}/role`,{body:{role}})).data;}
export async function setManagedUserStatus(userId:string,isActive:boolean,reason?:string,duration_hours?:number){return (await requestJson<ManagedUser>(userApiBaseUrl,"PATCH",`/admin/users/${userId}/status`,{body:{is_active:isActive,reason,duration_hours:duration_hours??null}})).data;}

export interface VerificationDetails {
  method: "pending" | "email" | "manual" | "unknown";
  verified_at: string | null;
  reviewer_name?: string | null;
  reviewer_avatar?: string | null;
  reason?: string | null;
  can_verify: boolean;
  notification_sent?: boolean | null;
}

export async function getVerification(id: string, signal: AbortSignal) {
  return (await requestJson<VerificationDetails>(userApiBaseUrl, "GET", `/admin/users/${id}/verification`, { signal })).data;
}

export async function verifySignup(user: ManagedUser, reason: string, confirmed: boolean) {
  return (await requestJson<VerificationDetails>(userApiBaseUrl, "POST", `/admin/users/${user.user_id}/verification`, {
    body: { email: user.email, reason, ownership_confirmed: confirmed },
  })).data;
}
