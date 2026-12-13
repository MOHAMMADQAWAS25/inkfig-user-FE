import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
const css=readFileSync("src/styles.css","utf8");
test("card identities and numeric reactions retain their size with regular-weight text",()=>{
  assert.match(css,/\.feed-post-card \.feed-card-footer \.feed-creator \{[^}]*font-size:\.85rem; font-weight:400/);
  assert.match(css,/\.feed-card-like \{[^}]*font-size:\.85rem; font-weight:400/);
  assert.match(css,/\.feed-card-footer \.feed-creator :is\(img,\.feed-creator-initial\) \{ width:28px; height:28px/);
  assert.match(css,/\.feed-card-like svg \{ flex:0 0 20px; color:#fff/);
  assert.match(css,/\.feed-card-like\.liked,\.feed-card-like\.liked svg \{ color:#e53935/);
  assert.match(css,/\.feed-card-footer \{[^}]*height:44px/);
  assert.match(css,/\.feed-card-like \{[^}]*background:transparent/);
  assert.match(css,/\.feed-card-like:is\(:hover,:focus-visible\):not\(:disabled\) \{ background:transparent/);
  assert.match(css,/\.artwork-modal-actions \.artwork-modal-like:is\(:hover,:focus-visible\):not\(:disabled\) \{ background:transparent; border-color:transparent; box-shadow:none/);
  assert.match(css,/\.profile-artwork-grid \.artwork-pin-like:hover \{ background:transparent; box-shadow:none/);
});
test("footer is opaque and theme-relative, with one dark grey divider",()=>{
  assert.match(css,/\.site-footer \{[^}]*border-top:1px solid #4b4d46; background:var\(--bg\)/);
  assert.match(css,/\.site-footer::before \{ display:none/);
});
test("profile galleries omit creator hover overlays and personal submissions use compact rows",()=>{
  const profile=readFileSync("src/features/profile/ProfilePage.tsx","utf8");
  assert.doesNotMatch(profile,/className="artwork-artist-link"/);
  const submissions=readFileSync("src/features/exhibitions/MyExhibitionSubmissionsPage.tsx","utf8");
  assert.match(submissions,/data-personal=\{!manage\}/);
  const rows=readFileSync("src/features/exhibitions/mySubmissionRows.css","utf8");
  assert.match(rows,/grid-template-areas: "media title date status action"/);
  assert.match(rows,/-webkit-line-clamp: 2/);
});

test("navbar trigger removes its frame only when it contains a fallback initial", () => {
  assert.match(css, /\.gallery-profile-menu > summary:has\(> \.avatar-initial\) \{\s*background: none;\s*border: 0;\s*box-shadow: none;\s*font-size: \.85rem;/);
});
