import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { defaults } from "../src/content/built-in.ts";
import { blank, cleanDoc, ContentError, docKeys, schema, webOrigin } from "../src/content/schema.ts";
import { imageKind } from "../src/lib/cms/image.ts";
import { searchEntries, siteChecks } from "../src/lib/cms/overview.ts";
import { toView } from "../src/lib/site-data.ts";

test("the built-in content passes the same checks as saved content", () => {
  assert.deepEqual(Object.keys(defaults).sort(), [...docKeys].sort());
  for (const key of docKeys) assert.deepEqual(cleanDoc(key, defaults[key]), defaults[key], key);
});

test("every built-in picture exists", () => {
  for (const [, src] of JSON.stringify(defaults).matchAll(/"(\/(?:images|logos)\/[^"]+)"/g)) assert.ok(fs.existsSync(`public${src}`), src);
});

test("hidden entries are not sent to visitors", () => {
  const d = structuredClone(defaults);
  d.awards.items[0].show = false;
  d.awards.items[0].title = "Secret award";
  const view = toView(d);
  assert.equal(view.awards.length, d.awards.items.length - 1);
  assert.ok(!JSON.stringify(view).includes("Secret award"));
});

test("unsafe links and pictures are refused", () => {
  const venture = defaults.ventures.items[0];
  for (const link of ["javascript:alert(1)", "http://example.com", "//example.com", "data:text/html,x"]) assert.throws(() => cleanDoc("ventures", { items: [{ ...venture, link }] }), ContentError, link);
  for (const photo of ["https://example.com/a.jpg", "/images/../secret", "/media/a/b", ""]) assert.throws(() => cleanDoc("ventures", { items: [{ ...venture, photo }] }), ContentError, photo);
});

test("the website address must be a complete one, because every page is built on it", () => {
  for (const url of ["#contact", "/", "mailto:a@b.co", "https://", "www.example.com", "http://example.com"]) {
    assert.equal(webOrigin(url), null, url);
    assert.throws(() => cleanDoc("seo", { ...defaults.seo, url }), /full address/, url);
  }
  assert.equal(cleanDoc("seo", { ...defaults.seo, url: "https://example.com/about?x=1" }).url, "https://example.com");
});

test("the page's scripts don't carry the built-in content, which may have been edited or hidden since", () => {
  for (const name of fs.readdirSync("src/components").filter((n) => n.endsWith(".tsx"))) {
    assert.ok(!fs.readFileSync(`src/components/${name}`, "utf8").includes("portfolioData"), name);
  }
});

test("the section list can't lose or repeat a section", () => {
  const { sections } = defaults.layout;
  assert.throws(() => cleanDoc("layout", { sections: sections.slice(1) }), ContentError);
  assert.throws(() => cleanDoc("layout", { sections: [...sections.slice(1), sections[1]] }), ContentError);
});

test("a new entry starts visible", () => {
  assert.equal(blank(schema.awards.fields.items.fields).show, true);
  assert.equal(blank(schema.career.fields.items.fields).current, false);
});

test("search and checks cover lists", () => {
  assert.ok(searchEntries(defaults).some((e) => e.href === "/admin/edit/career?open=items.0"));
  const d = structuredClone(defaults);
  d.press.items.forEach((i) => { i.show = false; });
  d.profile.portrait = "/media/gone";
  const keys = siteChecks(d, []).map((c) => c.key);
  assert.ok(keys.includes("press") && keys.includes("profile"));
});

test("picture types are read from the file, not its name", () => {
  assert.equal(imageKind(fs.readFileSync("public/images/altaf-portrait-lcb.jpg")), "image/jpeg");
  for (const s of ["<svg xmlns='http://www.w3.org/2000/svg'/>", "", "GIF89a......"]) assert.equal(imageKind(Uint8Array.from(Buffer.from(s, "latin1"))), null);
});
