export const workCategories = [
  { code: "photography", label: "home.filter.photography" },
  { code: "digital-art", label: "home.filter.digitalArt" },
  { code: "hand-art", label: "home.filter.handArt" },
  { code: "ai-art", label: "home.filter.aiArt" },
  { code: "video", label: "home.filter.video" },
  { code: "animation", label: "home.filter.animation" },
  { code: "other", label: "home.filter.other" },
] as const;

export function sortWorkTypes<T extends { code: string; group?: { group_id: string; position: number }; position?: number }>(types: readonly T[]): T[] {
  const rank = (code: string) => {
    const index = workCategories.findIndex(category => category.code === code);
    return index < 0 ? workCategories.length : index;
  };
  return [...types].sort((a, b) => {
    if (a.group && b.group) {
      return a.group.position - b.group.position || a.group.group_id.localeCompare(b.group.group_id)
        || (a.position ?? 0) - (b.position ?? 0);
    }
    return Number(Boolean(b.group)) - Number(Boolean(a.group)) || rank(a.code) - rank(b.code);
  });
}

const retiredWorkTypes = new Set(["audio", "games", "interactive", "vr-ar"]);

export function isAvailableWorkType(type: { code: string }): boolean {
  return !retiredWorkTypes.has(type.code);
}
