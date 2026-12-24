import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("..", import.meta.url);
const pages = readdirSync(root).filter((f) => f.endsWith(".html"));
const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", png: "image/png" };
let server, browser, base;

before(async () => {
  server = createServer((req, res) => {
    const path = new URL(req.url, "http://x").pathname.replace("/isherveers-tech-services/", "") || "index.html";
    const file = new URL(path, root);
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": types[path.split(".").pop()] }).end(readFileSync(file));
  }).listen(0, "127.0.0.1");
  await new Promise((r) => server.on("listening", r));
  base = `http://127.0.0.1:${server.address().port}/isherveers-tech-services/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

async function open(path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
  const page = await context.newPage();
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push(e.message));
  page.on("console", (m) => { if (/Content.Security.Policy/i.test(m.text())) page.problems.push(m.text()); });
  await context.route((url) => !url.href.startsWith(base), (r) => r.fulfill({ status: 200, body: "", headers: { "access-control-allow-origin": "*" } }));
  await page.goto(base + path);
  return page;
}

for (const file of pages) {
  test(`${file}: fits the screen, links work, nothing is blocked`, async () => {
    for (const width of [320, 390, 1280]) {
      const page = await open(file, { viewport: { width, height: 800 } });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `too wide at ${width}`);
      assert.deepEqual(page.problems, []);
      const left = await page.evaluate(() => ({
        untitled: [...document.querySelectorAll("iframe:not([title]), img:not([alt])")].length,
        h1: document.querySelectorAll("h1").length,
        links: [...document.querySelectorAll("a[href], link[href], script[src], img[src]")].map((e) => e.href || e.src),
      }));
      assert.equal(left.untitled, 0);
      assert.equal(left.h1, 1);
      for (const link of left.links.filter((l) => l.startsWith(base))) {
        const url = new URL(link);
        const target = url.pathname.replace("/isherveers-tech-services/", "") || "index.html";
        assert.ok(existsSync(new URL(target, root)), link);
        if (url.hash) assert.match(readFileSync(new URL(target, root), "utf8"), new RegExp(`id="${url.hash.slice(1)}"`), link);
      }
      await page.context().close();
    }
  });
}

test("the phone menu opens, and closes with Escape or a tap elsewhere", async () => {
  const page = await open("index.html");
  const menu = page.locator("nav.mainnav");
  assert.equal(await menu.isVisible(), false);
  await page.click(".navtoggle");
  assert.equal(await menu.isVisible(), true);
  await page.keyboard.press("Escape");
  assert.equal(await menu.isVisible(), false);
  await page.click(".navtoggle");
  await page.mouse.click(100, 700);
  assert.equal(await menu.isVisible(), false);
  assert.equal(await page.getAttribute(".navtoggle", "aria-expanded"), "false");
});

test("the menu is there without JavaScript", async () => {
  const page = await open("index.html", { javaScriptEnabled: false });
  assert.equal(await page.locator("nav.mainnav").isVisible(), true);
});

test("a service page's quote button picks its service", async () => {
  const page = await open("drone-photography.html");
  await page.click("text=Get a quote");
  await page.waitForURL(/contact/);
  assert.equal(await page.inputValue("[name=service]"), "drone");
});

test("the message writer copies and prepares an email", async () => {
  const page = await open("contact.html?service=nonsense", { permissions: ["clipboard-read", "clipboard-write"] });
  assert.equal(await page.inputValue("[name=service]"), "");
  await page.selectOption("[name=service]", "it");
  await page.fill("[name=about]", "Laptop & printer <b>slow</b>");
  await page.fill("[name=where]", "Ngongotahā");
  await page.click("[data-do=copy]");
  await page.waitForFunction(() => document.querySelector(".composer-status").textContent.startsWith("Copied"));
  const text = "Hi Isherveer,\n\nI'd like a quote for: Computer / IT support\n\nLaptop & printer <b>slow</b>\n\nWhere: Ngongotahā";
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), text);
  assert.equal(await page.textContent(".composer-text"), text);
  const mail = new URL(await page.getAttribute("[data-do=email]", "href"));
  assert.equal(mail.searchParams.get("body"), text.replaceAll("\n", "\r\n"));
  assert.equal(mail.searchParams.get("subject"), "Computer / IT support");
});
