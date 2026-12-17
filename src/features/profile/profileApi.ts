import { requestJson, userApiBaseUrl } from "../../api/httpClient";

export type PublicProfile = {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  follower_count: number;
  following_count: number;
  like_count: number;
  is_following: boolean;
  is_self: boolean;
  section_counts?: { posts: number; saved: number; likes: number };
};

export type ProfileAccount = {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  is_following: boolean;
};

export type ProfileSearchResult = {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
};

export type ProfileSearchPage = {
  items: ProfileSearchResult[];
  next_cursor: number | null;
};
export type ProfileAccountPage = { items: ProfileAccount[]; next_cursor: number | null };

export async function searchProfilesPage(
  query: string,
  cursor?: number,
  limit = 20,
  signal?: AbortSignal,
): Promise<ProfileSearchPage> {
  const parameters = new URLSearchParams({ query, limit: String(limit) });
  if (cursor !== undefined) parameters.set("cursor", String(cursor));
  return (
    await requestJson<ProfileSearchPage>(
      userApiBaseUrl,
      "GET",
      `/profiles/search?${parameters.toString()}`,
      { signal },
    )
  ).data;
}

export async function searchProfiles(query: string, signal?: AbortSignal): Promise<ProfileSearchResult[]> {
  return (await searchProfilesPage(query, undefined, 8, signal)).items;
}

const pendingOwnProfiles = new Map<string, Promise<PublicProfile>>();

export function getPublicProfile(userId: string, viewerId?: string): Promise<PublicProfile> {
  const load = () => requestJson<PublicProfile>(userApiBaseUrl, "GET", `/profiles/${userId}`).then(result => result.data);
  if (userId !== viewerId) return load();

  const pending = pendingOwnProfiles.get(viewerId);
  if (pending) return pending;
  const request = load().finally(() => pendingOwnProfiles.delete(viewerId));
  pendingOwnProfiles.set(viewerId, request);
  return request;
}

export async function getProfileConnections(
  userId: string,
  kind: "followers" | "following",
  cursor?: number,
): Promise<ProfileAccountPage> {
  const query=new URLSearchParams({limit:"50"});if(cursor!==undefined)query.set("cursor",String(cursor));
  return (
    await requestJson<ProfileAccountPage>(
      userApiBaseUrl,
      "GET",
      `/profiles/${userId}/${kind}?${query.toString()}`,
    )
  ).data;
}

export async function setProfileFollow(userId: string, following: boolean): Promise<void> {
  await requestJson<null>(
    userApiBaseUrl,
    following ? "PUT" : "DELETE",
    `/profiles/${userId}/follow`,
  );
}
