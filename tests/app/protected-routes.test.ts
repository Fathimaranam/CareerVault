import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { ZIP_SIZE_HEADER } from "@/config/certificate-routes";
import { navigationItems } from "@/config/navigation";
import { createAuth } from "@/lib/create-auth";
import { SECRET_KEY, startFakeStorage } from "../helpers/fake-storage";
import { readZip } from "../helpers/read-zip";
import { startTestDatabase } from "../helpers/test-database";

// Starts the built application with a temporary database and opens its pages
// over HTTP. "npm run test:app" builds the application first.

const PORT = 3979;
const BASE = `http://localhost:${PORT}`;
const SECRET = "test-secret-that-is-long-enough-1234";
const DAY = 24 * 60 * 60 * 1000;
const PASSWORD = "correct horse battery";

// Text that only the page itself shows, not the menu around it.
const privateText = (section: (typeof navigationItems)[number]) =>
  section.href === "/dashboard"
    ? "Your career, kept in one place."
    : section.description;

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let storage: Awaited<ReturnType<typeof startFakeStorage>>;
let auth: ReturnType<typeof createAuth>;
let app: ChildProcess;

before(async () => {
  database = await startTestDatabase({ maxConnections: 20 });
  storage = await startFakeStorage();
  // Prepares accounts directly in the temporary database.
  auth = createAuth({
    prisma: database.prisma,
    secret: SECRET,
    baseURL: BASE,
    sendEmail: async () => {},
    runAfterResponse: () => {},
  });

  // These settings win over the ones in .env.local.
  app = spawn(
    process.execPath,
    [path.join("node_modules", "next", "dist", "bin", "next"), "start", "-p", `${PORT}`],
    {
      stdio: "ignore",
      env: {
        ...process.env,
        DATABASE_URL: database.url,
        DIRECT_URL: database.url,
        BETTER_AUTH_SECRET: SECRET,
        BETTER_AUTH_URL: BASE,
        RESEND_API_KEY: "",
        ...storage.settings,
      },
    },
  );
  for (let i = 0; ; i++) {
    if (await fetch(`${BASE}/forgot-password`).then((r) => r.ok, () => false)) return;
    assert.ok(i < 100 && app.exitCode === null, "the application did not start");
    await wait(200);
  }
});
after(async () => {
  app?.kill();
  await storage?.stop();
  await database?.stop();
});
beforeEach(() => database.clear());

/** Creates a verified account and returns the cookie of a new session. */
async function logIn(email = "person@example.com") {
  const send = (path: string, body: object) =>
    auth.handler(
      new Request(`${BASE}/api/auth${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: BASE },
        body: JSON.stringify(body),
      }),
    );
  if (!(await database.prisma.user.findUnique({ where: { email } }))) {
    await send("/sign-up/email", { name: "Person", email, password: PASSWORD });
    await database.prisma.user.update({
      where: { email },
      data: { emailVerified: true },
    });
  }
  const response = await send("/sign-in/email", { email, password: PASSWORD });
  assert.equal(response.status, 200);
  return response.headers.getSetCookie()[0].split(";")[0];
}

async function open(href: string, cookie?: string, headers = {}) {
  const response = await fetch(BASE + href, {
    redirect: "manual",
    headers: { ...headers, ...(cookie && { cookie }) },
  });
  return {
    status: response.status,
    location: response.headers.get("location"),
    cacheControl: response.headers.get("cache-control") ?? "",
    text: await response.text(),
  };
}

// With a cookie, the check runs while the page is already being sent. The
// redirect is then part of the page instead of the status code.
const redirectsTo = (href: string, text: string) =>
  text.includes(`url=${href}"`) || text.includes(`;${href};`);

async function assertRefused(cookie: string) {
  for (const section of navigationItems) {
    const page = await open(section.href, cookie);
    assert.ok(redirectsTo("/login", page.text), `${section.href} redirects`);
    assert.ok(!page.text.includes(privateText(section)), section.href);

    // What Next.js asks for when someone clicks a link.
    const data = await open(section.href, cookie, { rsc: "1" });
    assert.ok(!data.text.includes(privateText(section)), section.href);
  }
}

test("without a session, every section leads to the login page", async () => {
  for (const section of navigationItems) {
    for (const href of [section.href, `${section.href}/anything?id=1`]) {
      const page = await open(href);
      assert.equal(page.status, 307, href);
      assert.equal(page.location, "/login", href);
      assert.equal(page.text.includes(privateText(section)), false, href);
    }
  }
});

test("with a session, every section opens and is not stored", async () => {
  const cookie = await logIn();
  for (const section of navigationItems) {
    const page = await open(section.href, cookie);
    assert.equal(page.status, 200);
    assert.ok(page.text.includes(privateText(section)), section.href);
    assert.ok(!redirectsTo("/login", page.text), section.href);
    assert.match(page.cacheControl, /no-store/);
  }
});

test("a made-up or changed cookie is refused", async () => {
  const cookie = await logIn();
  await assertRefused("better-auth.session_token=made-up.signature");
  await assertRefused(cookie.replace(/=./, "=_"));
});

test("an expired session is refused", async () => {
  const cookie = await logIn();
  await database.prisma.session.updateMany({
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  await assertRefused(cookie);
});

test("a revoked session is refused", async () => {
  const cookie = await logIn();
  await database.prisma.session.deleteMany();
  await assertRefused(cookie);
});

test("login and registration send only logged-in users to the dashboard", async () => {
  const cookie = await logIn();
  for (const [href, title] of [
    ["/login", "Welcome back"],
    ["/register", "Create your account</h1>"],
  ]) {
    const loggedIn = await open(href, cookie);
    assert.ok(redirectsTo("/dashboard", loggedIn.text), href);
    assert.ok(!loggedIn.text.includes(title), href);

    // An old cookie must show the form. Otherwise, the two pages would send the
    // visitor back and forth forever.
    for (const other of [undefined, "better-auth.session_token=old.cookie"]) {
      const visitor = await open(href, other);
      assert.ok(visitor.text.includes(title), href);
      assert.ok(!redirectsTo("/dashboard", visitor.text), href);
    }
  }
});

test("the other login pages and the login API work with and without a session", async () => {
  const pages = [
    ["/forgot-password", "Forgot your password?</h1>"],
    ["/reset-password?token=example", "Choose a new password</h1>"],
    ["/verify-email?status=verified", "Your email is verified</h1>"],
    ["/verify-email?status=verified&error=TOKEN_EXPIRED", "This link has expired</h1>"],
  ];
  const cookie = await logIn();
  for (const visitor of [undefined, cookie]) {
    for (const [href, title] of pages) {
      const page = await open(href, visitor);
      assert.equal(page.status, 200, href);
      assert.ok(page.text.includes(title), href);
      assert.ok(!redirectsTo("/dashboard", page.text), href);
    }
    assert.equal((await open("/api/auth/get-session", visitor)).status, 200);
  }
});

test("an address cannot choose where login or logout leads", async () => {
  const cookie = await logIn();
  const elsewhere = "https://evil.example";
  for (const name of ["next", "returnTo", "redirect", "callbackURL", "url"]) {
    const query = `?${name}=${encodeURIComponent(elsewhere)}`;
    assert.equal((await open(`/dashboard${query}`)).location, "/login");
    const login = await open(`/login${query}`, cookie);
    assert.ok(redirectsTo("/dashboard", login.text), name);
    assert.ok(!redirectsTo(elsewhere, login.text), name);
  }
});

test("the login page shows known messages only", async () => {
  const loggedOut = "You are logged out.";
  assert.ok((await open("/login?status=logged-out")).text.includes(loggedOut));
  assert.ok(!(await open("/login")).text.includes(loggedOut));
  const other = await open("/login?status=<b>send-money</b>");
  assert.ok(!other.text.includes("<b>send-money"));
});

test("logout ends this session, and only this one", async () => {
  const cookie = await logIn();
  const otherDevice = await logIn();
  const otherUser = await logIn("other@example.com");

  const response = await fetch(`${BASE}/api/auth/sign-out`, {
    method: "POST",
    headers: { cookie, origin: BASE, "content-type": "application/json" },
    body: "{}",
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.getSetCookie().join(), /session_token=;.*Max-Age=0/);
  assert.equal(await database.prisma.session.count(), 2);

  // Even someone who kept a copy of the cookie cannot use it any more.
  await assertRefused(cookie);
  for (const active of [otherDevice, otherUser]) {
    const page = await open("/dashboard", active);
    assert.ok(page.text.includes("Your career, kept in one place."));
  }
});

test("another website cannot log a user out", async () => {
  const cookie = await logIn();
  const response = await fetch(`${BASE}/api/auth/sign-out`, {
    method: "POST",
    headers: {
      cookie,
      origin: "https://other.example",
      "content-type": "application/json",
    },
    body: "{}",
  });
  assert.equal(response.status, 403);
  assert.equal(await database.prisma.session.count(), 1);
});

test("a session and its cookie are extended together", async () => {
  const cookie = await logIn();
  const inTwoDays = new Date(Date.now() + 2 * DAY);
  await database.prisma.session.updateMany({ data: { expiresAt: inTwoDays } });
  const expiresAt = async () =>
    (await database.prisma.session.findFirstOrThrow()).expiresAt.getTime();

  // A page cannot renew the cookie, so it must not extend the session either.
  await open("/dashboard", cookie);
  assert.equal(await expiresAt(), inTwoDays.getTime());

  const response = await fetch(`${BASE}/api/auth/get-session`, {
    headers: { cookie },
  });
  assert.ok((await expiresAt()) > Date.now() + 6 * DAY);
  assert.match(response.headers.getSetCookie().join(), /Max-Age=604800/);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
});

test("certificate files are only for their logged-in owner", async () => {
  const owner = await logIn();
  const other = await logIn("other@example.com");
  const { id: userId } = await database.prisma.user.findUniqueOrThrow({
    where: { email: "person@example.com" },
  });
  const { id } = await database.prisma.certificate.create({
    data: {
      userId,
      title: "Web basics",
      category: "COURSE",
      originalFileName: "scan.pdf",
      mimeType: "application/pdf",
      sizeBytes: 4,
      sha256: "a".repeat(64),
      storageKey: "example-key",
    },
  });
  storage.add({ key: "example-key", content: Buffer.from("%PDF") });
  const href = `/api/certificates/${id}/download`;

  for (const cookie of [undefined, "better-auth.session_token=made-up.signature"]) {
    const refused = await open(href, cookie);
    assert.equal(refused.status, 401);
    assert.equal(refused.location, null);
  }
  assert.equal((await open(href, other)).status, 404);
  assert.equal((await open(`/api/certificates/${id}/preview`, other)).status, 404);

  // The pages: the owner sees the details, others only that nothing is there.
  const page = `/career-vault/certificates/${id}`;
  const own = await open(page, owner);
  assert.ok(own.text.includes("Web basics") && own.text.includes("scan.pdf"));
  assert.ok(!own.text.includes("example-key"), "no storage key in the page");
  assert.ok((await open("/career-vault", owner)).text.includes(`href="${page}"`));
  assert.ok(!(await open("/career-vault", other)).text.includes("Web basics"));
  const foreign = await open(page, other);
  assert.ok(foreign.text.includes("This certificate does not exist"));
  assert.ok(!foreign.text.includes("Web basics"));
  assert.equal((await open(page)).location, "/login");

  const allowed = await open(href, owner);
  assert.equal(allowed.status, 302);
  assert.match(allowed.cacheControl, /no-store/);
  assert.equal(await (await fetch(allowed.location!)).text(), "%PDF");
});

test("collections are changed only by their logged-in owner", async () => {
  const send = (method: string, href: string, cookie: string, body = {}) =>
    fetch(BASE + href, {
      method,
      headers: { cookie, origin: BASE, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  const owner = await logIn();
  const other = await logIn("other@example.com");
  assert.equal((await send("POST", "/api/collections", "", { name: "x" })).status, 401);

  const created = await send("POST", "/api/collections", owner, { name: "Internships" });
  assert.equal(created.status, 201);
  const { collection } = await created.json();
  const href = `/api/collections/${collection.id}`;
  assert.equal((await send("PATCH", href, other, { name: "Stolen" })).status, 404);
  assert.equal((await send("PATCH", href, owner, { name: "My work" })).status, 200);
  assert.equal((await send("PUT", `${href}/certificates/${collection.id}`, owner)).status, 404);
  assert.equal((await send("DELETE", `${href}/certificates/${collection.id}`, "")).status, 401);
  assert.ok((await open("/career-vault/collections", owner)).text.includes("My work"));
  assert.ok(!(await open("/career-vault/collections", other)).text.includes("My work"));

  assert.equal((await send("DELETE", href, "")).status, 401);
  assert.equal((await send("DELETE", href, other)).status, 404);
  assert.equal((await send("DELETE", href, owner)).status, 200);
  assert.ok(!(await open("/career-vault/collections", owner)).text.includes("My work"));
});

test("only the owner can edit, download as ZIP and delete a certificate", async () => {
  const owner = await logIn();
  const other = await logIn("other@example.com");
  const { id: userId } = await database.prisma.user.findUniqueOrThrow({
    where: { email: "person@example.com" },
  });
  const content = Buffer.from("%PDF");
  const { id } = await database.prisma.certificate.create({
    data: {
      userId,
      title: "Web basics",
      category: "COURSE",
      originalFileName: "scan.pdf",
      mimeType: "application/pdf",
      sizeBytes: 4,
      sha256: createHash("sha256").update(content).digest("hex"),
      storageKey: "example-key",
    },
  });
  storage.versions.length = 0;
  storage.add({ key: "example-key", content });
  const address = `${BASE}/api/certificates/${id}`;
  const details = () => {
    const form = new FormData();
    form.set("title", "New title");
    form.set("category", "WORKSHOP");
    return form;
  };
  const change = (cookie: string, origin = BASE) => {
    const headers = { cookie, origin };
    return [
      () => fetch(address, { method: "PATCH", headers, body: details() }),
      () => fetch(`${BASE}/api/certificates/zip`, { method: "POST", headers, body: JSON.stringify({ ids: [id] }) }),
      () => fetch(address, { method: "DELETE", headers }),
    ];
  };

  for (const [status, refused] of [
    [401, change("")],
    [404, change(other)],
    [403, change(owner, "https://other.example")],
  ] as const) {
    for (const send of refused) assert.equal((await send()).status, status);
  }
  const page = `/career-vault/certificates/${id}/edit`;
  assert.equal((await open(page)).location, "/login");
  assert.ok((await open(page, other)).text.includes("This certificate does not exist"));
  assert.ok((await open(page, owner)).text.includes('value="Web basics"'));
  assert.equal(storage.versions.length, 1);

  const [edit, zip, remove] = change(owner);
  assert.equal((await edit()).status, 200);
  assert.ok((await open(`/career-vault/certificates/${id}`, owner)).text.includes("New title"));
  const answer = await zip();
  assert.equal(answer.status, 200);
  const received = Buffer.from(await answer.arrayBuffer());
  // The browser compares both, so that it never saves a part of a ZIP.
  assert.equal(answer.headers.get(ZIP_SIZE_HEADER), `${received.length}`);
  const [file] = readZip(received);
  assert.deepEqual([file.name, file.content], ["scan.pdf", content]);
  assert.equal((await remove()).status, 200);
  assert.equal(storage.versions.length, 0);
  assert.equal(await database.prisma.certificate.count(), 0);
});

test("the upload page opens only for logged-in users", async () => {
  const href = "/career-vault/certificates/new";
  assert.equal((await open(href)).location, "/login");

  const cookie = await logIn();
  const page = await open(href, cookie);
  assert.equal(page.status, 200);
  for (const text of ["Certificate file", "up to 4 MB", "Volunteering", "Semester 8"]) {
    assert.ok(page.text.includes(text), text);
  }
  assert.ok((await open("/career-vault", cookie)).text.includes(`href="${href}"`));

  await database.prisma.session.deleteMany();
  const refused = await open(href, cookie);
  assert.ok(redirectsTo("/login", refused.text));
  assert.ok(!refused.text.includes("Certificate file"));
});

test("the upload address accepts only approved files from logged-in users", async () => {
  const upload = async (cookie: string, name: string, size: number, fields = {}) => {
    const body = new FormData();
    body.set("file", new File(["%PDF-".padEnd(size)], name));
    const all = { title: "Web basics", category: "COURSE", ...fields };
    for (const [field, value] of Object.entries(all)) body.set(field, `${value}`);
    const response = await fetch(`${BASE}/api/certificates`, {
      method: "POST",
      headers: { cookie, origin: BASE },
      body,
    });
    return { status: response.status, text: await response.text() };
  };
  const MB = 1024 * 1024;
  const cookie = await logIn();
  storage.versions.length = 0;

  assert.equal((await upload("", "scan.pdf", 100)).status, 401);
  const exe = await upload(cookie, "scan.exe", 100);
  assert.equal(exe.status, 400);
  assert.match(exe.text, /format is not supported/);
  const slightlyLarge = await upload(cookie, "scan.pdf", 4 * MB + 1);
  assert.equal(slightlyLarge.status, 400);
  const veryLarge = await upload(cookie, "scan.pdf", 6 * MB);
  assert.equal(veryLarge.status, 413);
  for (const { text } of [slightlyLarge, veryLarge]) {
    assert.match(text, /The limit is 4 MB/);
  }
  assert.equal(storage.versions.length, 0);

  const saved = await upload(cookie, "scan.pdf", 4 * MB);
  assert.equal(saved.status, 201);
  assert.ok(!saved.text.includes("users/"), "no storage key in the answer");
  assert.equal(storage.versions[0].content?.length, 4 * MB);

  assert.equal((await upload(cookie, "copy.pdf", 4 * MB)).status, 409);
  const kept = await upload(cookie, "copy.pdf", 4 * MB, { keepCopy: true });
  assert.equal(kept.status, 201);
  assert.equal(await database.prisma.certificate.count(), 2);
});

test("files sent to the browser hold no storage code or settings", async () => {
  const folder = path.join(".next", "static");
  const names = await readdir(folder, { recursive: true });
  const scripts = names.filter((name) => name.endsWith(".js"));
  assert.ok(scripts.length > 0);
  for (const name of scripts) {
    const text = await readFile(path.join(folder, name), "utf8");
    for (const secret of ["STORAGE_", "AWS4", "storageKey", SECRET_KEY]) {
      assert.ok(!text.includes(secret), `${name} contains ${secret}`);
    }
  }
});
