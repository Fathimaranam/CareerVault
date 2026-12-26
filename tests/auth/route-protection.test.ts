import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { navigationItems } from "@/config/navigation";
import { config } from "@/proxy";

// These two tests fail if someone adds a workspace page and forgets to protect
// it. tests/app checks the behaviour in the running application.

test("the quick check covers every section", () => {
  assert.deepEqual(
    config.matcher.toSorted(),
    navigationItems.map(({ href }) => `${href}/:path*`).toSorted(),
  );
});

test("every workspace page checks the session itself", async () => {
  const folder = path.join("src", "app", "(workspace)");
  const files = await readdir(folder, { recursive: true });
  const pages = files.filter((file) => path.basename(file) === "page.tsx");
  assert.equal(pages.length >= navigationItems.length, true);

  for (const page of pages) {
    const code = await readFile(path.join(folder, page), "utf8");
    assert.match(code, /<SignedInOnly>|await requireUser\(\)/, page);
  }
});
