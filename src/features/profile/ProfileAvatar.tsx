import { useState, type ImgHTMLAttributes } from "react";
export function ProfileAvatar({ name, url, language, className = "profile-avatar-image", alt = "", loading = "lazy" }: {
  name: string; url?: string | null; language: string; className?: string; alt?: string; loading?: ImgHTMLAttributes<HTMLImageElement>["loading"];
}) {
  const [failed, setFailed] = useState<string | null>(null);
  return url && failed !== url ? <img className={className} src={url} alt={alt} loading={loading} onError={() => setFailed(url)}/>
    : <AvatarInitial name={name} language={language} className={className} alt={alt}/>;
}

export function AvatarInitial({ name, language, className = "", alt = "", emptyInitial = "I" }: {
  name: string;
  language: string;
  className?: string;
  alt?: string;
  emptyInitial?: string;
}) {
  const initial = Array.from(name.trim())[0]?.toLocaleUpperCase(language) || emptyInitial;
  return <span className={`avatar-initial ${className} profile-avatar-initial`} role={alt ? "img" : undefined}
    aria-label={alt || undefined} aria-hidden={!alt || undefined}>{initial}</span>;
}
