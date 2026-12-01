import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("exhibition cards open a scoped native popup while home/profile keep artwork routes",()=>{
  const read=path=>readFileSync(new URL(`../src/features/${path}`,import.meta.url),"utf8");
  const card=read("exhibitions/ExhibitionArtworkCard.tsx");
  assert.doesNotMatch(card,/\/artwork\//);
  assert.match(card,/<Link className="exhibition-artwork-artist"/);
  assert.match(card,/aria-haspopup="dialog"/);
  const popup=read("exhibitions/ExhibitionArtworkPopup.tsx");
  const dialog=read("exhibitions/ExhibitionArtworkDialog.tsx");
  assert.match(dialog,/showModal\(\)/);assert.match(dialog,/usePageScrollLock\(true\)/);
  assert.match(dialog,/createPortal\(/);assert.doesNotMatch(dialog,/<ArtworkHeader\s*\/>/);
  assert.match(popup,/<ExhibitionArtworkDialog/);assert.match(popup,/ArtworkDetailModal containedInDialog/);
  assert.match(popup,/mediaFooter=\{exhibitionId \? <>\{currentRating \? <ExhibitionRatingControls/);
  assert.match(popup,/className="exhibition-expanded-share"/);
  assert.match(read("exhibitions/ExhibitionsPage.tsx"),/useExhibitionArtworkNavigation\(popupScope\)/);
  const navigation=read("exhibitions/useExhibitionArtworkNavigation.ts");
  assert.match(navigation,/entry\?\.scope === scope/);
  assert.match(navigation,/navigate\(-1\)/);
  assert.match(navigation,/preventScrollReset: true/);
  for(const path of ["feed/PostCard.tsx","profile/ProfilePage.tsx"]){assert.match(read(path),/artworkPath\(language,/);assert.doesNotMatch(read(path),/ExhibitionArtworkPopup/);}
  const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");
  assert.match(css,/\.exhibition-artwork-popup:not\(\[open\]\) \{ display:none/);
});
