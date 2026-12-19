import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import ts from "typescript";

test("all free-form textareas opt into content direction and multiline paragraph handling", () => {
  let count = 0;
  for (const filename of fs.readdirSync("src", { recursive: true }).filter(name => name.endsWith(".tsx"))) {
    const fullPath = path.join("src", filename);
    const source = ts.createSourceFile(fullPath, fs.readFileSync(fullPath, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    function visit(node) {
      if ((ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && node.tagName.getText(source) === "textarea") {
        const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
        const direction = attributes.find(item => item.name.getText(source) === "dir");
        assert.equal(direction?.initializer?.text, "auto", fullPath);
        assert.ok(attributes.some(item => item.name.getText(source) === "data-user-text"), fullPath);
        count++;
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  assert.ok(count >= 10, "Audit includes all report, artwork, exhibition and administration forms");
});
