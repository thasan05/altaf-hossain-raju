// Full walk through the admin panel in a browser: npm run test:e2e
// Needs an EMPTY local database (npm run db:local) and the built site running (npm start).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import pg from "pg";
import { chromium } from "playwright-core";

const url = process.env.DATABASE_URL ?? "";
assert.match(url, /@(localhost|127\.0\.0\.1)[:/]/, "This test writes to the database, so it only runs against a local one.");
const site = process.env.SITE_URL ?? "http://localhost:3000";
const db = new pg.Client({ connectionString: url });
await db.connect();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errors = [];
const page = await (await browser.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("dialog", (d) => d.accept());
const live = async () => (await fetch(site)).text();
const done = (name) => console.log("ok -", name);
const saved = (text) => page.locator(".save-bar p", { hasText: text }).waitFor();

// Signed out
for (const path of ["/admin", "/admin/edit/profile", "/admin/preview", "/admin/messages", "/admin/photos"]) {
  const r = await fetch(site + path, { redirect: "manual" });
  assert.equal(r.status, 307, path);
  assert.match(r.headers.get("location"), /\/admin\/login/);
}
const forged = await fetch(`${site}/admin`, { redirect: "manual", headers: { cookie: "cms_session=eyJhbGciOiJub25lIn0.eyJ1c2VySWQiOiIxIiwidXNlcm5hbWUiOiJ4In0." } });
assert.equal(forged.status, 307);
done("admin pages refuse visitors and forged sessions");

await page.goto(`${site}/admin/edit/profile`);
await page.getByLabel("Email").fill("Tester@Example.test");
await page.getByLabel("Password").fill("wrong password here");
await page.getByRole("button", { name: "Sign in" }).click();
await page.getByText("don't match").waitFor();
await db.query("INSERT INTO admin_users (id, email, name, password_hash) VALUES ($1,'tester@example.test','Tester',$2)", [randomUUID(), await bcrypt.hash("correct horse battery", 10)]);
await page.getByLabel("Email").fill("tester@example.test");
await page.getByLabel("Password").fill("correct horse battery");
await page.getByRole("button", { name: "Sign in" }).click();
await page.getByRole("heading", { name: "Profile" }).waitFor();
done("wrong password refused, right one opens the page asked for");

// Draft, then publish
const before = await page.getByLabel("Introduction").inputValue();
await page.getByLabel("Introduction").fill("Draft statement for the test.");
await page.getByRole("button", { name: "Save draft" }).click();
await saved("Draft saved");
assert.ok(!(await live()).includes("Draft statement for the test."));
await page.goto(`${site}/admin/preview`);
await page.getByText("Draft statement for the test.").waitFor();
done("a draft shows in the preview and not to visitors");
await page.goto(`${site}/admin/edit/profile`);
assert.equal(await page.getByLabel("Introduction").inputValue(), "Draft statement for the test.");
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
assert.ok((await live()).includes("Draft statement for the test."));
done("publishing changes the live site at once");

// The version from before this panel can be brought back
assert.equal((await db.query("SELECT published_by FROM cms_revisions WHERE key = 'profile' ORDER BY id LIMIT 1")).rows[0].published_by, "the earlier panel");

// History
await page.getByLabel("Introduction").fill(before);
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
await page.reload();
await page.getByRole("button", { name: "Restore as draft" }).nth(1).click();
await saved("Restored");
await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some((t) => t.value === "Draft statement for the test."));
assert.ok((await live()).includes(before.slice(0, 40)));
await page.getByRole("button", { name: "Discard this draft" }).click();
await page.waitForFunction((b) => [...document.querySelectorAll("textarea")].some((t) => t.value === b), before);
done("an earlier version comes back as a draft and can be discarded");

// Autosave, live preview, search
await page.getByLabel("Introduction").fill("Typed and kept without a button.");
await saved("Draft saved");
assert.ok(!(await live()).includes("Typed and kept without a button."));
await page.frameLocator(".live iframe").getByText("Typed and kept without a button.").waitFor();
await page.getByLabel("Introduction").fill("");
await saved("this can't be empty");
await page.getByLabel("Introduction").fill("Left the page straight after typing.");
await page.getByRole("link", { name: "Overview" }).click();
await page.getByRole("heading", { name: "Overview" }).waitFor();
await page.waitForTimeout(800);
await page.goto(`${site}/admin/edit/profile`);
assert.equal(await page.getByLabel("Introduction").inputValue(), "Left the page straight after typing.");
await page.getByRole("button", { name: "Discard this draft" }).click();
await page.waitForFunction((b) => [...document.querySelectorAll("textarea")].some((t) => t.value === b), before);
await page.keyboard.press("Control+k");
await page.keyboard.type("robi terr");
await page.keyboard.press("Enter");
await page.waitForURL(/open=/);
await page.locator(".item-body").waitFor();
await page.goto(`${site}/admin/edit/profile`);
done("typing saves a draft, the preview follows, and search opens an entry");

// Leaving and coming back: the Back button, and an entry that isn't finished yet
await page.getByLabel("Introduction").fill("Kept through the Back button.");
await saved("Draft saved");
await page.getByRole("link", { name: "Career", exact: true }).click();
await page.getByRole("button", { name: "Add a job" }).click();
await page.locator(".item-body").getByLabel("Job title").fill("Half-typed Job");
await saved("Not saved yet");
await page.goBack();
await page.getByRole("heading", { name: "Profile" }).waitFor();
assert.equal(await page.getByLabel("Introduction").inputValue(), "Kept through the Back button.");
await page.getByRole("link", { name: "Career", exact: true }).click();
await page.getByRole("button", { name: "Half-typed Job", exact: true }).waitFor();
await page.getByRole("button", { name: "Remove Half-typed Job" }).click();
await saved("Draft saved");
done("the Back button and unfinished entries lose nothing");

// The same part open in two windows
await page.goto(`${site}/admin/edit/contact`);
const second = await page.context().newPage();
second.on("dialog", (d) => d.accept());
await second.goto(`${site}/admin/edit/contact`);
const address = await page.getByLabel("Address", { exact: true }).inputValue();
await page.getByLabel("Address", { exact: true }).fill("From the first window");
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
await second.getByLabel("Origin").fill("From the second window");
await second.getByText("after you opened it here").waitFor();
assert.ok((await live()).includes("From the first window"));
assert.equal((await db.query("SELECT draft FROM cms_documents WHERE key = 'contact'")).rows[0].draft, null);
await second.getByRole("button", { name: "Load the other version" }).click();
await second.waitForFunction(() => [...document.querySelectorAll("input")].some((i) => i.value === "From the first window"));
await second.close();
await page.getByLabel("Address", { exact: true }).fill(address);
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
await page.goto(`${site}/admin`);
await page.getByRole("button", { name: "Publish all drafts" }).click();
await page.getByText(/Published \d parts?\./).waitFor();
await page.goto(`${site}/admin/edit/profile`);
await page.getByLabel("Introduction").fill(before);
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
done("a window opened earlier can't undo newer work without asking");

// Backup: downloads, comes back as drafts, and a bad file changes nothing
const backup = await (await page.context().request.get(`${site}/admin/backup-file`)).json();
assert.equal((await fetch(`${site}/admin/backup-file`, { redirect: "manual" })).status, 307);
await page.goto(`${site}/admin/backup`);
const load = async (content) => {
  await page.locator("input[type=file]").setInputFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ content })) });
  await page.getByRole("button", { name: "Load as drafts" }).click();
};
await load({ ...backup.content, contact: { ...backup.content.contact, linkedin: "javascript:alert(1)" } });
await page.getByText("start links with").waitFor();
assert.equal((await db.query("SELECT COUNT(*)::int AS n FROM cms_documents WHERE draft IS NOT NULL")).rows[0].n, 0);
await load({ awards: { items: [{ ...backup.content.awards.items[0], title: "From the backup" }, ...backup.content.awards.items.slice(1)] } });
await page.getByText("Loaded 1 part as a draft").waitFor();
assert.ok(!(await live()).includes("From the backup"));
await page.goto(`${site}/admin`);
await page.getByRole("button", { name: "Publish all drafts" }).click();
await page.getByText("Published 1 part.").waitFor();
assert.ok((await live()).includes("From the backup"));
done("a backup loads as drafts and publishes together");

// Checks
await page.goto(`${site}/admin/edit/contact`);
await page.getByLabel("LinkedIn address").fill("javascript:alert(1)");
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("start links with");
done("unsafe links are refused with a reason");
await page.goto(`${site}/admin/edit/seo`);
await page.getByLabel("Website address").fill("#contact");
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("full address");
assert.equal((await fetch(site)).status, 200);
done("a website address that would break the page is refused");

// Lists: add, reorder, hide, remove
await page.goto(`${site}/admin/edit/leadership`);
await page.getByRole("button", { name: "Add a role" }).click();
const entry = page.locator(".item-body");
await entry.getByLabel("Role", { exact: true }).fill("Test Adviser");
await entry.getByLabel("Organisation").fill("Test Society");
await entry.getByLabel("Dates").fill("2026");
await page.getByRole("button", { name: "Move Test Adviser up" }).click();
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
assert.ok((await live()).includes("Test Adviser"));
await entry.getByLabel("Show on the site").uncheck();
await page.getByRole("button", { name: "Publish", exact: true }).click();
await page.waitForTimeout(1500);
assert.ok(!(await live()).includes("Test Adviser"), "a hidden entry must not reach visitors in any form");
await page.getByRole("button", { name: "Remove Test Adviser (hidden)" }).click();
await page.getByRole("button", { name: "Publish", exact: true }).click();
await page.waitForTimeout(1500);
done("an entry can be added, moved, hidden and removed");

// Sections and headings
await page.goto(`${site}/admin/edit/layout`);
await page.getByRole("button", { name: "Testimonials", exact: true }).click();
await page.locator(".item-body").getByLabel("Show on the site").uncheck();
await page.getByRole("button", { name: "Move Career up" }).click();
await page.getByRole("button", { name: "Numbers", exact: true }).click();
await page.locator(".item-body").getByLabel("Heading optional", { exact: true }).fill("A new heading for the numbers");
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
const h = await live();
assert.ok(!h.includes('id="testimonials"') && h.indexOf('id="career"') < h.indexOf('id="about"') && h.includes("A new heading for the numbers"));
done("sections hide, move and take new headings");

// Photos
await page.goto(`${site}/admin/edit/profile`);
await page.getByRole("button", { name: "Change photo" }).first().click();
await page.locator("dialog[open] input[type=file]").setInputFiles("public/images/lcb-campus-workshop.jpg");
await page.waitForFunction(() => document.querySelector(".picker > img")?.getAttribute("src")?.startsWith("/media/"));
const src = await page.locator(".picker > img").first().getAttribute("src");
await page.getByRole("button", { name: "Publish", exact: true }).click();
await saved("Published");
assert.ok((await live()).includes(encodeURIComponent(src)));
const img = await fetch(site + src);
assert.equal(img.status, 200);
assert.match(img.headers.get("content-type"), /^image\/(webp|jpeg)$/);
await page.goto(`${site}/admin/photos`);
await page.getByRole("button", { name: "Delete" }).click();
await page.getByText("is used on the site").waitFor();
await page.locator("input[type=file]").setInputFiles({ name: "fake.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<script>alert(1)</script>") });
await page.getByText("couldn't be read as a photo").waitFor();
done("a photo uploads, appears on the site, and can't be deleted while in use");

// Contact form
const visitor = await (await browser.newContext()).newPage();
visitor.on("pageerror", (e) => errors.push(e.message));
await visitor.goto(site);
await visitor.getByRole("link", { name: "Book Keynote" }).first().click();
await visitor.waitForFunction(() => Math.abs(document.getElementById("contact").getBoundingClientRect().top) < 200);
await visitor.getByLabel("Your Full Name").fill("Visitor One");
await visitor.getByRole("textbox", { name: "Email Address" }).fill("visitor@example.com");
await visitor.getByLabel("Scope of Inquiry").fill("Hello, <b>this</b> is a test message.");
await visitor.getByRole("button", { name: "Send message" }).click();
await visitor.getByText("Your message has been sent.").waitFor();
await page.goto(`${site}/admin/messages`);
await page.getByText("<b>this</b> is a test message.").waitFor();
await page.getByRole("button", { name: "Mark as read" }).click();
await page.getByRole("button", { name: "Mark as new" }).waitFor();
done("a visitor's message is stored and shown as plain text");

// Another person: added, signed in, removed and signed out at once
await page.goto(`${site}/admin/people`);
await page.getByLabel("Name", { exact: true }).fill("Helper");
await page.getByLabel("Email").fill("helper@example.test");
await page.getByLabel("First password").fill("a long helper password");
await page.getByRole("button", { name: "Add this person" }).click();
await page.getByText("Helper can sign in now").waitFor();
const helper = await (await browser.newContext()).newPage();
await helper.goto(`${site}/admin`);
await helper.getByLabel("Email").fill("helper@example.test");
await helper.getByLabel("Password").fill("a long helper password");
await helper.getByRole("button", { name: "Sign in" }).click();
await helper.getByRole("heading", { name: "Overview" }).waitFor();
await page.reload();
await page.getByRole("row", { name: "Helper" }).getByRole("button", { name: "Remove" }).click();
await page.getByRole("cell", { name: "Helper" }).waitFor({ state: "detached" });
await helper.goto(`${site}/admin/messages`);
await helper.getByRole("heading", { name: "Sign in to edit the site" }).waitFor();
done("a person can be added, and removing them ends their session");

// Password and sign out
await page.goto(`${site}/admin/account`);
await page.getByLabel("Current password").fill("correct horse battery");
await page.getByLabel("New password", { exact: false }).first().fill("another long password");
await page.getByLabel("New password again").fill("another long password");
await page.getByRole("button", { name: "Change password" }).click();
await page.getByText("Password changed.").waitFor();
await page.getByRole("button", { name: "Sign out" }).click();
await page.getByRole("heading", { name: "Sign in to edit the site" }).waitFor();
done("password change and sign out");

const old = (await db.query("SELECT to_regclass('site_profile') AS t")).rows[0].t;
console.log("earlier panel's tables present:", Boolean(old));
assert.deepEqual(errors, []);
done("no browser errors");
await browser.close();
await db.end();
