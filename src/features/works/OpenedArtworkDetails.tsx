import { WorkTypeLabel } from "./WorkTypeLabel";
import { numberLocale } from "../../i18n/numberLocale";
import type { MouseEventHandler, ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Language } from "../../i18n/resources";
import { relativeTime } from "../../lib/relativeTime";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { ArtworkDisclosure } from "./ArtworkDisclosure";
import { OpenedArtworkLinks } from "./OpenedArtworkLinks";
import { WorkExhibitionBadge } from "./WorkExhibitionBadge";
import type { Work } from "./worksApi";
import "./artworkPage.css";

type OpenedArtworkDetailsProps = {
  work: Work;
  language: Language;
  title: ReactNode;
  creatorAction?: ReactNode;
  linkCreator?: boolean;
  showExhibitionTags?: boolean;
  onCreatorClick?: MouseEventHandler<HTMLAnchorElement>;
};

export function OpenedArtworkDetails({
  work, language, title, creatorAction, linkCreator = true, showExhibitionTags = true, onCreatorClick,
}: OpenedArtworkDetailsProps) {
  const identity = <>
    <ProfileAvatar name={work.artist_name} url={work.artist_avatar_url} language={language} className="artwork-creator-initial" />
    <span className="artwork-creator-identity">
      <strong dir="auto">{work.artist_name}</strong>
      <time className="artwork-relative-date" dateTime={work.created_at} title={new Date(work.created_at).toLocaleString(numberLocale(language))}>
        {relativeTime(work.created_at, language)}
      </time>
    </span>
  </>;

  return <>
    <div className="artwork-page-creator">
      {linkCreator
        ? <Link to={`/${language}/profile/${work.owner_user_id}`} onClick={onCreatorClick}>{identity}</Link>
        : <div className="artwork-creator-static">{identity}</div>}
      {creatorAction}
    </div>
    {title}
    <ArtworkDisclosure key={work.work_id} kind="tags">
      <div className="artwork-page-tags artwork-opened-tags">
        <span className="artwork-page-category"><WorkTypeLabel nameEn={work.type_name_en} label={language === "ar" ? work.type_name_ar : work.type_name_en} /></span>
        {work.secondary_type_id && <span className="artwork-page-category"><WorkTypeLabel nameEn={work.secondary_type_name_en} label={language === "ar" ? work.secondary_type_name_ar : work.secondary_type_name_en} /></span>}
        {showExhibitionTags && <WorkExhibitionBadge exhibitions={work.exhibitions} compact />}
      </div>
    </ArtworkDisclosure>
    {work.description?.trim() &&
      <ArtworkDisclosure key={`description:${work.work_id}`} kind="description" className="artwork-page-description">
        <p dir="auto" data-user-text="">{work.description}</p>
      </ArtworkDisclosure>}
    {work.links.length > 0 && <OpenedArtworkLinks links={work.links} className="artwork-page-links" />}
  </>;
}
