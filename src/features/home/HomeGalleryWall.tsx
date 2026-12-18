import { memo } from "react";
import leftImage from "../../assets/home-banner-left.jpg";
import centerImage from "../../assets/home-banner-center.webp";
import rightImage from "../../assets/home-banner-right.jpg";
import { artworkImageProtection } from "../works/artworkImageProtection";
import "./homeGalleryWall.css";

const frames = [
  { rank: 1, image: centerImage },
  { rank: 2, image: leftImage },
  { rank: 3, image: rightImage },
];

export const HomeGalleryWall = memo(function HomeGalleryWall() {
  return (
    <div className="home-gallery-wall hero-stage" data-count={frames.length} aria-hidden="true">
      {frames.map(({ rank, image }) => (
        <figure className="home-wall-frame" data-rank={rank} key={rank}>
          <div className="home-wall-mat">
            <img {...artworkImageProtection} src={image} alt="" loading="eager" decoding="async"/>
          </div>
        </figure>
      ))}
      <span className="hero-sparks" aria-hidden="true"/>
    </div>
  );
});
