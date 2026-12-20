import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Check the files about to ship. The deploy shell can differ from the build shell.
export function checkProductionApis(scripts) {
  const expected = new Set([
    "https://user-api.inkfig-hu.com/api/v1",
    "https://main-api.inkfig-hu.com/api/v1",
  ]);
  for (const script of scripts) {
    if (/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/api(?:\/|\b)/i.test(script)) {
      throw new Error("Local API in the web build. Rebuild with production API addresses before deploying.");
    }
    for (const url of expected) if (script.includes(url)) expected.delete(url);
  }
  if (expected.size) throw new Error("Missing production API in the web build: " + [...expected].join(", "));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const assets = new URL("../dist/assets/", import.meta.url);
  const files = readdirSync(assets).filter(name => name.endsWith(".js"));
  checkProductionApis(files.map(name => readFileSync(new URL(name, assets), "utf8")));
  console.log("Verified production API addresses in the web build.");
}
