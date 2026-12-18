import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { buildSeo } from "../scripts/build-seo.mjs";
const brand = JSON.parse(await readFile(new URL("../src/seo/brand.json", import.meta.url), "utf8"));

test("homepage does not mount or style the removed About disclosure", async () => {
  const home = await readFile(new URL("../src/features/home/HomePage.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.doesNotMatch(home, /BrandIntroduction|brand-introduction/);
  assert.doesNotMatch(styles, /\.brand-introduction/);
});

test("generates localized initial HTML, real crawl assets and private-route headers", async () => {
  const directory = await mkdtemp(join(tmpdir(), "inkfig-seo-"));
  const output = pathToFileURL(directory + "/");
  try {
    await writeFile(new URL("index.html", output), '<html lang="en" dir="ltr"><head><!-- seo:start -->old<!-- seo:end --></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>');
    await mkdir(new URL("assets/", output));
    for (const name of ["index-B-dRd8or.js","gallery-1080-BkhTFl1Z.webp","index.js","index-B-dRd8or.html"]) {
      await writeFile(new URL("assets/" + name, output), "");
    }
    await buildSeo(output);
    for (const language of ["en", "ar"]) for (const suffix of ["", "exhibition/"]) {
      const html = await readFile(new URL(`${language}/${suffix}index.html`, output), "utf8");
      assert.ok(html.includes(`<html lang="${language}" dir="${language === "ar" ? "rtl" : "ltr"}">`));
      assert.ok(html.includes(`rel="canonical" href="https://inkfig-hu.com/${language}/${suffix}"`));
      assert.equal((html.match(/<title>/g) || []).length, 1);
      for (const code of ["en", "ar", "x-default"]) assert.ok(html.includes(`hreflang="${code}"`));
      assert.ok(html.includes("/assets/app.js"));
      assert.ok(html.includes("index, follow, max-image-preview:large"));
      assert.equal(html.includes('"@type":"WebSite"'), suffix === "");
      if (suffix === "") {
        const schema = JSON.parse(html.match(/<script data-seo type="application\/ld\+json">(.*?)<\/script>/s)[1]);
        assert.equal(schema.name, "InkFig");
        assert.deepEqual(schema.alternateName, brand.alternateName);
        assert.equal(schema["@id"], "https://inkfig-hu.com/#website");
      }
      assert.ok(!html.includes('class="brand-introduction"'));
      assert.ok(html.includes('<div id="root"></div>'));
    }
    const root = await readFile(new URL("index.html", output), "utf8");
    assert.ok(root.includes('"url":"https://inkfig-hu.com/"'));
    assert.ok(!root.includes('class="brand-introduction"'));
    const sitemap = await readFile(new URL("sitemap.xml", output), "utf8");
    assert.equal((sitemap.match(/<loc>/g) || []).length, 4);
    assert.equal((sitemap.match(/<xhtml:link/g) || []).length, 12);
    assert.doesNotMatch(sitemap, /signup|profile|admin|submissions|review|lastmod/);
    const robots = await readFile(new URL("robots.txt", output), "utf8");
    assert.match(robots, /Sitemap: https:\/\/inkfig-hu.com\/sitemap.xml/);
    assert.doesNotMatch(robots, /Disallow|<html/);
    const headers = await readFile(new URL("_headers", output), "utf8");
    const cacheRules = headers.trim().split("\n\n").filter(rule => rule.includes("Cache-Control"));
    assert.deepEqual(cacheRules, ["gallery-1080-BkhTFl1Z.webp", "index-B-dRd8or.js"].map(
      name => "/assets/" + name + "\n  Cache-Control: public, max-age=31536000, immutable"
    ));
    const routes = headers.trim().split("\n\n").filter(rule => rule.includes("X-Robots-Tag"));
    assert.equal(routes.length, 19);
    for (const path of ["login", "signup", "verify-email", "reset-password", "settings", "profile", "upload", "notifications", "admin/*", "exhibition/*/review", "exhibition/*/submissions"]) {
      for (const suffix of path.includes("*") ? [""] : ["", "/"]) {
        assert.ok(routes.includes(`/:lang/${path}${suffix}\n  X-Robots-Tag: noindex, follow`));
      }
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("Cloudflare accepts up to 100 rules and the build catches overflow before publishing", async () => {
  const directory = await mkdtemp(join(tmpdir(), "inkfig-rule-limit-"));
  const output = pathToFileURL(directory + "/");
  try {
    await writeFile(new URL("index.html", output), "<html><!-- seo:start --><!-- seo:end --></html>");
    await mkdir(new URL("assets/", output));
    for (let i = 0; i < 81; i++) await writeFile(new URL(`assets/file${i}-abcdefgh.js`, output), "");
    await buildSeo(output);
    assert.equal((await readFile(new URL("_headers", output), "utf8")).trim().split("\n\n").length, 100);
    await writeFile(new URL("assets/extra-abcdefgh.js", output), "");
    await assert.rejects(buildSeo(output), /Cloudflare _headers limit exceeded \(101\/100 rules\)/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
