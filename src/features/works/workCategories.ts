export const workCategories = [
  { code: "photography", label: "home.filter.photography" },
  { code: "digital-art", label: "home.filter.digitalArt" },
  { code: "hand-art", label: "home.filter.handArt" },
  { code: "ai-art", label: "home.filter.aiArt" },
  { code: "video", label: "home.filter.video" },
  { code: "animation", label: "home.filter.animation" },
  { code: "other", label: "home.filter.other" },
] as const;

export function sortWorkTypes<T extends { code: string }>(types: readonly T[]): T[] {
  const rank = (code: string) => {
    const index = workCategories.findIndex(category => category.code === code);
    return index < 0 ? workCategories.length : index;
  };
  return [...types].sort((a, b) => rank(a.code) - rank(b.code));
}

const retiredWorkTypes = new Set(["audio", "games", "interactive", "vr-ar"]);

export function isAvailableWorkType(type: { code: string }): boolean {
  return !retiredWorkTypes.has(type.code);
}
