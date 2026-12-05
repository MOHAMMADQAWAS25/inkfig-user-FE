import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
test("home keeps the texture and tint in one viewport layer and reveals the texture after decode", () => {
  const home = css.match(/^\.gallery-home \{([^}]+)\}/m)?.[1] ?? "";
  const dark = css.match(/:root\[data-theme="dark"\] \.gallery-home \{([^}]+)\}/)?.[1] ?? "";
  const layer = css.match(/\.gallery-background \{([^}]+)\}/)?.[1] ?? "";
  const viewport = css.match(/\.gallery-background-viewport \{([^}]+)\}/)?.[1] ?? "";
  const tint = css.match(/\.gallery-background-viewport::after \{([^}]+)\}/)?.[1] ?? "";
  const component = readFileSync(new URL("../src/features/home/GalleryBackground.tsx", import.meta.url), "utf8");
  assert.match(home, /--gallery-tint: linear-gradient\(rgb\(238 231 189 \/ 0\.82\), rgb\(238 231 189 \/ 0\.94\)\)/);
  assert.match(dark, /--gallery-tint: linear-gradient\(rgb\(16 20 12 \/ 0\.84\), rgb\(16 20 12 \/ 0\.94\)\)/);
  assert.match(home, /position: relative; isolation: isolate/);
  assert.match(home, /background: var\(--gallery-background-color\)/);
  assert.match(layer, /position: absolute; inset: 0; z-index: -1; pointer-events: none/);
  assert.match(viewport, /position: fixed; inset: 0/);
  assert.match(tint, /position: absolute; inset: 0; background: var\(--gallery-tint\)/);
  assert.match(css, /\.gallery-background-viewport img \{[^}]*opacity: 0/);
  assert.match(css, /\.gallery-background-viewport img\[data-ready="true"\] \{ opacity: 1/);
  assert.match(component, /gallery-home-texture\.webp/);
  assert.match(component, /image\.decode\(\)\.then\(\(\) => setReady\(true\)/);
  assert.doesNotMatch(home + dark, /cover fixed|background-attachment/);
  assert.doesNotMatch(layer, /will-change|filter:|animation:|transition:/);
});
