import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("exhibition names appear in artwork details only",()=>{
  const read=path=>readFileSync(new URL("../src/features/"+path,import.meta.url),"utf8");
  for(const path of ["feed/PostCard.tsx","profile/ProfilePage.tsx","exhibitions/ExhibitionArtworkCard.tsx"]){
    assert.doesNotMatch(read(path),/<WorkExhibitionBadge /);
  }
  for(const path of ["works/ArtworkPage.tsx","home/ArtworkDetailModal.tsx"]){
    assert.match(read(path),/<OpenedArtworkDetails /);
  }
  assert.match(read("works/OpenedArtworkDetails.tsx"),/<WorkExhibitionBadge /);
  assert.doesNotMatch(readFileSync(new URL("../src/styles.css",import.meta.url),"utf8"),/work-exhibition-overlay/);
});
