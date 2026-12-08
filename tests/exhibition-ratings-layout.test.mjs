import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("rating controls are gallery-only and card hover ratings are absent while detail summaries remain",()=>{
  const read=path=>readFileSync(new URL(`../src/features/${path}`,import.meta.url),"utf8");
  assert.match(read("exhibitions/ExhibitionArtworkCard.tsx"),/<article className=\{`exhibition-artwork-card/);
  assert.match(read("exhibitions/ExhibitionArtworkCard.tsx"),/onClick=\{event =>/);
  assert.match(read("exhibitions/ExhibitionArtworkCard.tsx"),/<ExhibitionRatingControls /);
  for(const path of ["feed/PostCard.tsx","profile/ProfilePage.tsx","works/ArtworkPage.tsx","works/WorkExhibitionBadge.tsx"]){
    assert.doesNotMatch(read(path),/ExhibitionRatingControls|changeExhibitionRating/);
  }
  for(const path of ["feed/PostCard.tsx","profile/ProfilePage.tsx"]){
    assert.doesNotMatch(read(path),/RatingSummary/);
    assert.doesNotMatch(read(path),/<WorkExhibitionBadge /);
  }
  assert.match(read("works/WorkExhibitionBadge.tsx"),/<Link[\s\S]*className="work-exhibition-tag-score"[\s\S]*\{scoreText\}[\s\S]*<\/Link>/);
  const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");
  assert.match(css,/\.exhibition-rating-overlay \{ position:absolute/);
  assert.match(css,/\.exhibition-rating-stars input \{[^}]*opacity:0/);
  assert.match(css,/\.exhibition-rating-stars label:has\(input:focus-visible\)/);
  assert.match(css,/prefers-reduced-motion:reduce[^\n]*exhibition-rating-overlay/);
});
