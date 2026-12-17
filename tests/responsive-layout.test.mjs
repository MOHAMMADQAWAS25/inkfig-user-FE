import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = path => readFileSync(new URL("../src/" + path, import.meta.url), "utf8");
const styles = source("styles.css");

test("home reserves the banner track before featured exhibitions load", () => {
  const css = source("features/home/homeTypographyHero.css");
  const banner = css.match(/^\.home-hero-slides \{([^}]+)\}/m)?.[1] ?? "";
  assert.match(banner, /^\s*block-size: clamp\(/m);
  assert.match(banner, /grid-template-rows: minmax\(0, 1fr\)/);
  assert.match(css, /\.home-hero-slides > section \{[^}]*min-block-size: 0/);
  assert.match(css, /grid-template-rows: var\(--stage-height\) minmax\(0, 1fr\)/);
  for (const layout of ["compact", "landscape"]) {
    const rule = css.split(`.home-hero-slides[data-layout="${layout}"] {`)[1]?.split("}")[0] ?? "";
    assert.match(rule, /block-size: (calc|clamp)\(/);
  }
});

test("tablet settings stack navigation and content across the whole intermediate range", () => {
  const range = styles.match(/@media \(min-width: 721px\) and \(max-width: 820px\) \{[\s\S]*?\n\}/g) ?? [];
  assert.ok(range.some(rule =>
    /\.settings-shell\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(rule) &&
    /\.settings-sections\s*\{[^}]*grid-template-columns:\s*repeat\(4,/.test(rule)));
  assert.match(styles, /\[dir="rtl"\] \.profile-avatar-camera > div\s*\{[^}]*left: auto; right: 0/);
});

test("narrow admin lists keep localized identity labels and release the desktop action width", () => {
  const categories = source("features/admin/administrationTabs.css");
  assert.match(categories, /\.admin-categories tbody tr\s*\{[^}]*grid-template-columns:\s*fit-content\(46%\) minmax\(0, 1fr\) auto/);
  assert.match(categories, /\.admin-categories tbody \.admin-category-delete-cell\s*\{[^}]*grid-column:\s*3;[^}]*width:\s*auto/);
  assert.match(categories, /\.admin-categories \.admin-row-actions summary\s*\{[^}]*width:\s*44px; height:\s*44px/);
  assert.match(styles, /@container report-panel [^{]*\{\s*\.reports-admin-page \.moderation-table\s*\{[^}]*min-width: 0/);
  for (const path of ["admin/AdminReportsPage", "reports/ContentReviewQueue"]) {
    assert.match(source("features/" + path + ".tsx"), /<td data-label=\{t\("/);
  }
});

test("short screens leave the rail scrollable and reserve space for the phone dock", () => {
  const board = source("features/exhibitions/exhibitionLeaderboard.css");
  assert.match(styles, /\.app-sidebar\s*\{[^}]*overflow-y: auto;[^}]*overscroll-behavior: contain/);
  assert.match(board, /\.exhibitions-page\.exhibition-leaderboard-page\.app-page-with-sidebar\s*\{[^}]*env\(safe-area-inset-bottom/);
  assert.match(board, /\.exhibition-leaderboard-board\s*\{ grid-area: 2 \/ 1 \/ 3 \/ -1/);
});
