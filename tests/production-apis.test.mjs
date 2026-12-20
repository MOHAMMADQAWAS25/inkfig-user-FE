import assert from "node:assert/strict";
import { test } from "node:test";
import { checkProductionApis } from "../scripts/check-production-apis.mjs";

const user = "https://user-api.inkfig-hu.com/api/v1";
const main = "https://main-api.inkfig-hu.com/api/v1";

test("accepts production API addresses in shared or separate chunks", () => {
  checkProductionApis(["entry", user, main]);
  checkProductionApis(["entry", JSON.stringify([user, main])]);
});

test("refuses missing, partial and local API configurations before deployment", () => {
  for (const chunks of [[], [user], [main]]) {
    assert.throws(() => checkProductionApis(chunks), /Missing production API/);
  }
  for (const address of ["localhost:8001", "localhost:8000", "127.0.0.1:8001", "[::1]:8000"]) {
    assert.throws(() => checkProductionApis([user, main, `http://${address}/api/v1`]), /Local API/);
  }
});
