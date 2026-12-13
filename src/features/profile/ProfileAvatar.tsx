import { useState, type ImgHTMLAttributes } from "react";
export function ProfileAvatar({ name, url, language, className = "profile-avatar-image", alt = "", loading = "lazy" }: {
  name: string; url?: string | null; language: string; className?: string; alt?: string; loading?: ImgHTMLAttributes<HTMLImageElement>["loading"];
}) {
  const [failed, setFailed] = useState<string | null>(null);
  return url && failed !== url ? <img className={`shared-avatar ${className}`} src={url} alt={alt} loading={loading} decoding="async" onError={() => setFailed(url)}/>
    : <span className={`shared-avatar ${className} profile-avatar-initial`} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={!alt || undefined}>{Array.from(name.trim())[0]?.toLocaleUpperCase(language) || "I"}</span>;
}
