import { deepStrictEqual as assertEquals, ok as assert } from "node:assert/strict";
import { test } from "vitest";

import { page } from "./page.ts";

const fetchPage = process.env.PAGE_TEST_FETCH;
const HANDLER_IDS = [
  "arena-more",
  "arena-menu",
  "arena-file",
  "arena-sample",
  "arena-cols-2",
  "arena-cols-3",
  "arena-menu-open",
  "arena-menu-sample",
  "arena-menu-cols-2",
  "arena-menu-cols-3",
  "arena-menu-editors",
  "arena-menu-viewers",
  "arena-menu-od-repo",
  "arena-menu-arena-repo",
] as const;

async function getHtml(): Promise<string> {
  if (fetchPage === "1") {
    const res = await fetch("https://arena.benchmarks.law/", { redirect: "follow" });
    return await res.text();
  }
  return page("/assets/arena.js");
}

test("GET / HTML has open-docs SiteNav wordmark and / arena crumb", async () => {
  const html = await getHtml();
  assertEquals(html.includes(`<header class="site-nav od-bar">`), true);
  assertEquals(html.includes(">CHILL<"), true);
  assertEquals(html.includes(">NEUROTIC<"), true);
  assertEquals(html.includes(`DOCX`), true);
  assertEquals(html.includes(`BENCH`), true);
  assertEquals(html.includes(`class="crumb">/ arena`), true);
});

test("GET / HTML: every arena nav menu action has a handler id", async () => {
  const html = await getHtml();
  for (const id of HANDLER_IDS) {
    assert(
      html.includes(`id="${id}"`),
      `expected handler id="${id}" in page HTML`,
    );
  }
});

test("crumb reads / arena and Contact is the last menu item (#5)", async () => {
  const html = await getHtml();
  assert(html.includes(`<span class="crumb">/ arena</span>`));
  const menu = html.slice(html.indexOf(`id="arena-menu"`));
  const items = [...menu.slice(0, menu.indexOf("</header>")).matchAll(/role="menuitem"[^>]*>([^<]*)</g)].map((m) => m[1].trim());
  assertEquals(items.at(-1), "Contact →");
  assert(menu.includes(`href="https://arthur.law/contact"`));
});

test("the menu has the Blog link, to the editors site's blog, in a new tab", async () => {
  // The one menu item no test covered (outside review, 2026-11-23).
  const html = await getHtml();
  const blog = html.match(/<a role="menuitem" id="arena-menu-blog"[^>]*>([^<]*)<\/a>/);
  assert(blog, "no Blog item in the menu");
  assertEquals(blog[1], "Blog →");
  // The attributes themselves, not substrings: `data-href="…"` contains `href="…"` and does not navigate (CodeRabbit on #17).
  const attrs = Object.fromEntries([...blog[0].matchAll(/\s([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  assertEquals(attrs.href, "https://editors.benchmarks.law/blog", blog[0]);
  assertEquals(attrs.target, "_blank", blog[0]);
  assert(attrs.rel?.split(/\s+/).includes("noopener"), blog[0]);
});
