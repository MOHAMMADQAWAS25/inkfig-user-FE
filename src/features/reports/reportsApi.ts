import { mainApiBaseUrl, requestJson, userApiBaseUrl } from "../../api/httpClient";

export type ReportReason="harassment"|"hate_speech"|"sexual_content"|"explicit_content"|"violence"|"spam"|"copyright"|"impersonation"|"other";
export type ReportStatus="pending"|"dismissed"|"actioned";
export const reportActions = ["dismissed", "suspended", "post_deleted", "exhibition_removed", "related", "unavailable", "legacy_action", "legacy_review"] as const;
export type ReportAction = typeof reportActions[number];
export type ReportEvent = {
  action: ReportAction;
  actor_name: string | null;
  occurred_at: string;
  duration_hours: number | null;
  reason: string | null;
  exhibition_name: string | null;
  source_report_id: string | null;
};
export type ReportItem={
  history?: ReportEvent[];
  regular_work?: boolean;
  exhibitions?: { exhibition_id: string; name: string }[];
  report_id:string;reporter_user_id:string;reporter_name:string;reporter_avatar_url?:string|null;reporter_reporting_blocked?:boolean;reporter_can_be_restricted?:boolean;target_type:"work"|"user";target_user_id:string;target_user_name:string;target_work_id:string|null;target_work_title:string|null;target_work_available?:boolean;target_work_published?:boolean;target_user_active?:boolean;reason_code:ReportReason;details:string|null;status:ReportStatus;reviewer_notes:string|null;created_at:string;reviewed_at:string|null};
export type ReportPage={queue_counts?:{user:number;work:number;history:number};items:ReportItem[];next_cursor:number|null;total?:number;type_counts?:{all:number;work:number;user:number}};
export type ReportFilters={action?:ReportAction;targetType?:"work"|"user";reasonCode?:string;sort?:"newest"|"oldest"};
export type PendingReportCount={pending_count:number;user?:number;work?:number};

export async function getPendingReportCount(signal?:AbortSignal){return (await requestJson<PendingReportCount>(userApiBaseUrl,"GET","/reports/pending-count",{signal})).data;}

export async function createReport(input:{targetType:"work"|"user";targetUserId:string;targetWorkId?:string;reasonCode:ReportReason;details?:string}){await requestJson<null>(userApiBaseUrl,"POST","/reports",{body:{target_type:input.targetType,target_user_id:input.targetUserId,target_work_id:input.targetWorkId??null,reason_code:input.reasonCode,details:input.details?.trim()||null}});}
export async function getReportingEligibility(signal?:AbortSignal){return (await requestJson<{allowed:boolean}>(userApiBaseUrl,"GET","/reports/eligibility",{signal})).data;}
export async function setReporterRestriction(id:string,blocked:boolean,reason?:string,duration_hours?:number){await requestJson<null>(userApiBaseUrl,"PUT",`/reports/reporters/${id}/restriction`,{body:{blocked,reason,duration_hours:duration_hours??null}});}
export async function getReports(status?:ReportStatus|"history",cursor?:number,filters:ReportFilters={},signal?:AbortSignal){const query=new URLSearchParams({limit:"25"});if(status)query.set("status",status);if(cursor!==undefined)query.set("cursor",String(cursor));if(filters.action)query.set("action",filters.action);if(filters.targetType)query.set("target_type",filters.targetType);if(filters.reasonCode)query.set("reason_code",filters.reasonCode);if(filters.sort)query.set("sort",filters.sort);return (await requestJson<ReportPage>(userApiBaseUrl,"GET",`/reports?${query.toString()}`,{signal})).data;}
export async function reviewReport(id:string,status: "dismissed",notes?:string){await requestJson<null>(userApiBaseUrl,"PATCH",`/reports/${id}`,{body:{status,notes:notes?.trim()||null}});window.dispatchEvent(new Event("inkfig:reports-changed"));}

export async function deleteReportedArtwork(reportId: string, reason: string): Promise<void> {
 await requestJson<null>(mainApiBaseUrl, "POST", `/works/reports/${reportId}/delete-artwork`, { body: { reason } });
 window.dispatchEvent(new Event("inkfig:reports-changed"));
}

export async function suspendReportedUser(reportId: string, reason: string, durationHours?: number): Promise<void> {
 await requestJson<null>(userApiBaseUrl, "POST", `/reports/${reportId}/suspend-user`, {
  body: { is_active: false, reason, duration_hours: durationHours ?? null },
 });
 window.dispatchEvent(new Event("inkfig:reports-changed"));
}

export async function removeReportedExhibitionWork(reportId: string, exhibitionId: string, reason: string) {
  const query = new URLSearchParams({exhibition_id: exhibitionId});
  await requestJson<null>(mainApiBaseUrl, "POST", `/works/reports/${reportId}/remove-exhibition-work?${query}`, {body:{reason}});
  window.dispatchEvent(new Event("inkfig:reports-changed"));
}
