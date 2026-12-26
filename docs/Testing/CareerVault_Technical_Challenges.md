# CareerVault Technical Challenges

| Field | Details |
|---|---|
| Purpose | Explains real problems from the development, for learning, presentations and interviews |
| State | 26 December 2026, branch `feat/authentication` |
| Related document | [Testing documentation](CareerVault_Testing_Documentation.md) |

Every challenge comes from the code, the tests, the Git history or the recorded development sessions. If something was planned in advance and never failed, the text says so. Points that are not tested yet are marked in bold.

**Before an interview:** the spoken examples are only a guide. This project was built with the help of an AI assistant, so be open about that. Tell only what you have understood yourself: open the named files, repeat the tests and use your own words.

## Overview

| ID | Challenge | Module |
|---|---|---|
| [CH-01](#ch-01--choosing-and-configuring-prisma-7) | Choosing and configuring Prisma 7 | Database |
| [CH-02](#ch-02--pooled-and-direct-neon-connections) | Pooled and direct Neon connections | Database |
| [CH-03](#ch-03--migration-checksums-and-windows-line-endings) | Migration checksums and Windows line endings | Migrations |
| [CH-04](#ch-04--applying-migrations-safely) | Applying migrations safely | Migrations |
| [CH-05](#ch-05--uuids-together-with-better-auth) | UUIDs together with Better Auth | Database and authentication |
| [CH-06](#ch-06--expired-sessions-that-still-worked) | Expired sessions that still worked | Sessions |
| [CH-07](#ch-07--keeping-the-session-token-away-from-scripts) | Keeping the session token away from scripts | Sessions |
| [CH-08](#ch-08--protecting-private-pages) | Protecting private pages | Route protection |
| [CH-09](#ch-09--fair-and-exact-rate-limiting) | Fair and exact rate limiting | Rate limiting |
| [CH-10](#ch-10--two-mistakes-that-only-unusual-tests-found) | Two mistakes that only unusual tests found | Authentication |
| [CH-11](#ch-11--email-delivery-and-its-failures) | Email delivery and its failures | Email |
| [CH-12](#ch-12--backblaze-b2-deleted-files-that-were-only-hidden) | Backblaze B2: deleted files that were only hidden | File storage |
| [CH-13](#ch-13--private-files-with-temporary-links) | Private files with temporary links | File storage |
| [CH-14](#ch-14--upload-checks-and-cleaning-up-after-a-failure) | Upload checks, and cleaning up after a failure | Certificate upload |
| [CH-15](#ch-15--deleting-from-two-systems-at-once) | Deleting from two systems at once | Certificate deletion |
| [CH-16](#ch-16--the-zip-download-that-only-a-real-browser-could-break) | The ZIP download that only a real browser could break | ZIP download |
| [CH-17](#ch-17--an-answer-of-ok-for-another-users-data) | An answer of "OK" for another user's data | Ownership |
| [CH-18](#ch-18--keyboard-focus-and-responsive-pages) | Keyboard focus and responsive pages | Interface and accessibility |
| [CH-19](#ch-19--pages-that-nextjs-keeps-in-memory) | Pages that Next.js keeps in memory | Application framework |
| [CH-20](#ch-20--security-warnings-in-packages) | Security warnings in packages | Dependencies |
| [CH-21](#ch-21--tests-that-gave-the-wrong-impression) | Tests that gave the wrong impression | Testing |
| [CH-22](#ch-22--one-ssl-setting-with-two-meanings) | One SSL setting with two meanings | Database |

**Good choices for a short presentation:** CH-12 (deleted files), CH-16 (ZIP download), CH-09 (rate limiting) and CH-15 (deleting from two systems).

## CH-01 – Choosing and configuring Prisma 7

**Module:** Database

**Problem:** Prisma 8 had just been released, but the project needed Prisma Client and a login library that works with it. Prisma 7 also needs more setup than older versions.

**Symptoms:** Prisma kept suggesting an update. Its commands do not read `.env.local`, where Next.js projects keep their settings.

**Root cause:** Prisma 8 removes Prisma Client, and Better Auth does not support Prisma 8 yet. In Prisma 7, the application connects through a driver adapter, and commands have their own configuration file.

**Investigation:** The release notes and support dates of both versions were compared with what the login library needs.

**Solution:** The project stays on Prisma 7.10.1. `prisma7.config.ts` loads `.env.local` for commands. `src/lib/prisma.ts` creates one shared client with the PostgreSQL adapter and reuses it when the development server reloads, so connections do not pile up.

**Verification:** `prisma validate`, `prisma generate`, the build and `npm run db:check` succeeded.

**Learning:** The newest version is not always the right one. Check what your other libraries support first.

**Interview explanation:** "I stayed on Prisma 7 because version 8 removed the client that our login library depends on. I checked the support dates, so it was a planned decision and not an accident."

## CH-02 – Pooled and direct Neon connections

**Module:** Database

**Problem:** Neon gives two addresses for one database. Each has its own purpose, and they are easy to confuse.

**Symptoms:** The check command warned: `DIRECT_URL should be Neon's direct address`. One line in `.env.local` also had no closing quote.

**Root cause:** The pooled address had been pasted into both settings. They differ only by the text `-pooler`.

**Investigation:** `scripts/check-database.ts` was written to test both connections. It compares the addresses and prints clear warnings, but never an address or password.

**Solution:** The running application uses the pooled address, which shares a few connections between many requests. Prisma commands use the direct address, because schema changes may not work through the pooler. Both lines were corrected.

**Verification:** `npm run db:check` showed two `[OK]` lines and no warning.

**Learning:** A small check command finds setup mistakes faster than reading settings by eye. Both connections had answered, so "it connects" did not prove that the setup was right.

**Interview explanation:** "The app uses the connection pool because many short requests share it. Migrations use a direct connection. I wrote a check that warns when the two are mixed up, and it caught exactly that mistake."

## CH-03 – Migration checksums and Windows line endings

**Module:** Migrations

**Problem:** Prisma stores a checksum of every applied migration. The first file no longer matched it.

**Symptoms:** The SHA-256 of the local file was different from the value stored in Neon, although nobody had edited the SQL.

**Root cause:** Git on Windows had changed the invisible line endings from LF to CRLF when it wrote the file.

**Investigation:** The local file, the version in Git and the value in Neon were compared. Git and Neon matched, so only the local copy was different. A first correction with Git Bash skipped the files, because its `grep` hides these characters.

**Solution:** `.gitattributes` now keeps LF for all migration files. The existing copies were converted with a small Node script, which wrote a file only if the result was identical to Git's version.

**Verification:** All three checksums matched, and `prisma migrate status` reported an up-to-date database.

**Learning:** A checksum compares bytes, not meaning. A rule in `.gitattributes` works only when Git writes the files again, so existing copies need a separate correction.

**Interview explanation:** "A migration looked changed although nobody had touched it. I compared the file, Git and the database, and found that Windows line endings were the reason. I fixed the cause with a Git attribute instead of ignoring the difference."

## CH-04 – Applying migrations safely

**Module:** Migrations

**Problem:** A migration on the wrong database, or one that changes existing data, is hard to undo.

**Symptoms:** At first, the settings contained only one Neon database, so any migration command would have changed it.

**Root cause:** There was no separate development branch. Prisma also cannot express some rules, such as "the end is not before the start", and its comparison does not see them.

**Investigation:** Each migration first ran on a temporary PostgreSQL. The SQL was reviewed before it was applied.

**Solution:** A Neon `dev` branch was created. Before each migration, a script asks the database for its branch ID and stops if it is not `dev`. `prisma migrate deploy` is used, because it only applies waiting migrations and never resets a database. The missing rules were added to the SQL by hand as `CHECK` constraints.

**Verification:** Snapshots before and after showed that earlier tables were unchanged. The `CHECK` rules were confirmed directly in the database. The production branch was not touched.

**Learning:** Ask the database where you are instead of trusting a setting. Know what a tool's comparison does not cover.

**Interview explanation:** "I treat migrations as one-way steps: test on a temporary database, review the SQL, confirm the branch, apply, then compare before and after."

## CH-05 – UUIDs together with Better Auth

**Module:** Database and authentication

**Problem:** All tables use UUIDs as IDs, but Better Auth normally creates its own kind of random ID.

**Symptoms:** No failure happened, because this was found while planning the tables.

**Root cause:** PostgreSQL accepts only real UUIDs in a `uuid` column. Better Auth's normal IDs do not have that form.

**Investigation:** Better Auth's required tables were read with its own schema checker, then compared with the project's rules.

**Solution:** The setting `generateId: "uuid"` in `src/lib/create-auth.ts` makes Better Auth use UUIDs. Its table and field names stay as it expects them.

**Verification:** The schema checker passed. The 34 tests in `auth.test.ts` create users and sessions in the real `uuid` columns.

**Learning:** Read what a library expects before creating tables. A change after data exists is much more work.

**Interview explanation:** "I wanted one ID type for all tables. I checked the library's requirements before writing the first migration, so the login tables and our own tables fit together from the start."

## CH-06 – Expired sessions that still worked

**Module:** Sessions

**Problem:** In a test, a session continued to work after its end time.

**Symptoms:** The check "an expired session is refused" failed on a temporary PostgreSQL server.

**Root cause:** Prisma's PostgreSQL adapter treats times as UTC. The temporary server ran on India time, which moved every end time by 5.5 hours.

**Investigation:** The first explanation was wrong: the test's SQL was blamed. The same effect returned while the certificate tables were tested. A closer look at the stored times then showed the real cause.

**Solution:** The temporary databases now run on UTC. The application code did not need a change.

**Verification:** Neon reported GMT, which is equal to UTC here, so real sessions end on time. Automated tests cover expired sessions.

**Learning:** If an explanation does not fit completely, keep looking. Every future database for this project must use UTC.

**Interview explanation:** "My first explanation for a failed test was wrong, and I corrected it when the problem came back. The cause was a time zone difference between the database and the driver. Now UTC is a fixed requirement."

## CH-07 – Keeping the session token away from scripts

**Module:** Sessions

**Problem:** A stolen session token lets someone act as the user.

**Symptoms:** The login and session answers contained the token as readable JSON, in addition to the protected cookie.

**Root cause:** This is how Better Auth builds its answers. The `HttpOnly` cookie protects the token from scripts, but the copy in the answer did not have this protection.

**Investigation:** The answers of the login API were inspected while route protection was built.

**Solution:** `create-auth.ts` removes the token from both answers. Sessions stay in the database, so logout and a password reset end them on the server at once.

**Verification:** A test searches the answers for the token. The browser run also searched the page and browser storage. A copied cookie was refused after logout.

**Learning:** A protection helps only if there is no second, unprotected copy. Look at what a library really sends.

**Interview explanation:** "Our cookie was HttpOnly, but the same token was also in the JSON answer. I removed it there and added a test, so an update cannot bring it back unnoticed."

## CH-08 – Protecting private pages

**Module:** Route protection

**Problem:** Private pages must never send content to someone without a valid session, also after logout.

**Symptoms:** Before this step, anyone could open `/dashboard` directly.

**Root cause:** A cookie can be old or made up, so its presence proves nothing. A check in the shared layout is also not enough, because Next.js does not run a layout again when someone moves between its pages.

**Investigation:** The Next.js documentation was read. Tests then sent missing, made-up, changed, expired and deleted sessions.

**Solution:** There are two checks. `src/proxy.ts` quickly redirects visitors without a cookie. `requireUser()` looks up the session in the database inside every private page. A small browser component handles the Back button and other open tabs.

**Verification:** Tests against the built application cover all six sections. Another test fails if a new page forgets the check.

**Learning:** A quick check is for comfort, and the check next to the data is for security.

**Interview explanation:** "I do not trust the cookie alone. The proxy gives a fast redirect, but each page checks the session in the database. A test searches all pages, so nobody can add an unprotected one by mistake."

## CH-09 – Fair and exact rate limiting

**Module:** Rate limiting

**Problem:** Login attempts must be limited, but normal users on a busy college network must not be blocked.

**Symptoms:** Two problems were found: a counter that could keep growing under normal use, and the risk that simultaneous attempts pass together.

**Root cause:** Better Auth's own counter starts again only after a quiet period. And if code first reads a number and then writes it, several requests can read the same old number.

**Investigation:** The library's code was read. Tests sent many attempts at the same moment.

**Solution:** Our own counting rule uses fixed periods. One SQL statement (`INSERT … ON CONFLICT DO UPDATE`) checks and counts, and PostgreSQL locks the row meanwhile. Login has a limit per email and IP address, plus a wider one per email. Emails are stored only as hashes made with a secret.

**Verification:** With a limit of 3, exactly 3 of 20 simultaneous attempts passed. The exact end of a period is tested to the millisecond. The tests also ran on a PostgreSQL 18 server with 20 connections.

**Learning:** Checking and counting must be one step. Test the boundary and the same moment, not only the normal case.

**Interview explanation:** "I use a fixed window with an atomic upsert. The database does the check and the count in one statement, so parallel requests cannot slip through. I proved it with 20 requests at once."

## CH-10 – Two mistakes that only unusual tests found

**Module:** Authentication

**Problem:** Two hidden mistakes did not appear in normal use.

**Symptoms:** (1) Two registrations with one email at the same moment both reported success. (2) The limit table contained a readable password reset token.

**Root cause:** (1) Both requests passed the check "does this account exist?" before one was saved. For the other, Better Auth returned a made-up user. (2) The key of a counter contains the address of the request, and a reset link has the token in its address.

**Investigation:** Requests were sent together, and the contents of the tables were read after each flow.

**Solution:** (1) After registration, the result is compared with the account that was really saved. (2) The token is replaced by a fixed word before counting.

**Verification:** Automated tests now cover both. One account is created, and no usable token is in the database.

**Learning:** Look at what is stored, not only at what is shown. Secrets can hide in addresses, keys and logs.

**Interview explanation:** "A race condition gave a false success message, and a token was saved in a place nobody expected. I found both by testing simultaneous requests and by reading the tables afterwards."

## CH-11 – Email delivery and its failures

**Module:** Email

**Problem:** An email service can be slow, unavailable or lose an answer. The user must not be stuck, and nobody should learn who has an account.

**Symptoms:** This was planned from the start and tested with caused failures.

**Root cause:** Sending an email depends on another company's server. An email is also sent only for real accounts, so a slower answer could reveal that an account exists.

**Investigation:** Tests gave made-up answers: a network error, 401, 429, 500 and 503.

**Solution:** Temporary failures are tried up to three times with one idempotency key, so a lost answer does not cause a second email. Registration waits for the email, keeps the account if it fails, and offers "send again". The reset email is sent after the answer, so the reply is the same for everyone.

**Verification:** Five email tests, login tests and Chrome runs passed. **A real email has not been sent yet.**

**Learning:** Decide for each email whether the user must know about a failure or must not notice a difference.

**Interview explanation:** "Verification and reset emails fail differently on purpose. For registration I tell the user. For a reset, the reply must be the same for everyone, so the failure goes only to the log."

## CH-12 – Backblaze B2: deleted files that were only hidden

**Module:** File storage

**Problem:** A deleted certificate must really be gone, but B2 keeps old versions of every file.

**Symptoms:** In the first live test, a deleted file could no longer be downloaded, but it was still stored.

**Root cause:** The code was first written for a storage service without versions. In B2, a simple delete only adds a "hidden" marker. The test storage did not keep versions either, so automated tests could not find this.

**Investigation:** A small made-up file was uploaded to the real bucket and deleted. Then all its versions were listed.

**Solution:** `remove()` lists every version of exactly this file, deletes each one by its ID and lists again. It reports success only when nothing is left. The S3 details stay behind one interface, so the rest of the application does not know the provider. The test storage now keeps versions like B2.

**Verification:** The live test found nothing left. Later, a certificate was deleted in the real application: one file and one marker before, nothing afterwards.

**Learning:** "S3-compatible" does not mean "the same". A test copy is only as good as our knowledge of the real service, so test the real one too.

**Interview explanation:** "All tests were green, but the real bucket still had the deleted file. I changed the deletion to remove every version, and I improved the fake storage so that the tests would find this problem today."

## CH-13 – Private files with temporary links

**Module:** File storage

**Problem:** Users need to open their files, but the bucket must stay private.

**Symptoms:** With the strict test storage, some links were refused with status 403, for example for file names with spaces or `*`.

**Root cause:** A signed link works only if it is written exactly as it was signed. The standard URL code writes a space as `+`, but the S3 rules expect `%20`.

**Investigation:** The test storage calculates signatures with its own code. It found the difference without using the real bucket.

**Solution:** The server checks the owner first and then creates a link that works for 5 minutes. The query is written with strict encoding. The link also sets the file's name and type, so an upload cannot pretend to be a web page.

**Verification:** On real B2, a missing signature, a changed link and an expired link were all refused. A Malayalam file name was kept.

**Learning:** Checking the owner and signing the link belong together. The link contains the storage key, but the key alone opens nothing.

**Interview explanation:** "The browser never gets storage credentials. It gets a signed link for one file and five minutes, and only after the server has checked the owner."

## CH-14 – Upload checks, and cleaning up after a failure

**Module:** Certificate upload

**Problem:** A file goes to the storage and its details go to the database. Either step can fail. The browser's description of a file can also be false.

**Symptoms:** A review found a gap: if the database had saved the record but its answer got lost, the cleanup would have deleted a good file.

**Root cause:** Two separate systems cannot share one transaction. "No answer" does not mean "not saved".

**Investigation:** Tests caused failures at each step: storage, database, a lost answer and the cleanup itself.

**Solution:** The server checks the size before reading, and takes the type from the first bytes. It stores the file first and then the record. If the record fails, it looks for the record once more before it removes the file, and it tries the cleanup twice.

**Verification:** Tests cover each failure. A leftover is still possible if the server stops in the middle, and this is listed as a known limitation.

**Learning:** Plan for the moment between two steps. A cleanup can also do harm.

**Interview explanation:** "I store the file first, because a record without a file would be a broken promise. If the database seems to fail, I check whether it really did before I delete anything."

## CH-15 – Deleting from two systems at once

**Module:** Certificate deletion

**Problem:** Deleting a certificate removes a database record and a stored file. A failure in between must not leave a mess.

**Symptoms:** This was planned before building. The question was which one to delete first.

**Root cause:** The database can undo a deletion, but the storage cannot.

**Investigation:** Tests caused storage failures, a failure at the last database step and two deletions at the same moment.

**Solution:** The record is deleted inside a database transaction, which stays open until the file is gone. If the storage fails, the database undoes everything. If only the last step fails, the record is deleted once more.

**Verification:** After a failed deletion, the record and its collections were unchanged, and the next try worked. Real B2 had nothing left.

**Learning:** Do the step that can be undone first, and confirm it last. The price is an open transaction during the storage requests.

**Interview explanation:** "The database part can be rolled back, and the file cannot. So I keep the transaction open while the file is removed, and I make every retry safe."

## CH-16 – The ZIP download that only a real browser could break

**Module:** ZIP download

**Problem:** A user must never save an incomplete ZIP, so the browser compares the received size with the announced size.

**Symptoms:** All ZIP tests passed, but in Chrome no ZIP was saved.

**Root cause:** Next.js removes the `content-length` header from the answers of API routes. The browser code found no size and treated every ZIP as incomplete.

**Investigation:** The download was first tried on a tiny page without the application, where it worked. A new test against the built application then showed that the header was missing, and the Next.js source confirmed it.

**Solution:** The size is now sent in our own header, `x-zip-size`. Every file is also compared with its stored SHA-256 before the ZIP is made.

**Verification:** The built application is now tested for this header. In Chrome, all files in the ZIP were identical to the originals. Python and the Windows ZIP tool opened it too.

**Learning:** A test that calls a function directly does not see what the framework changes afterwards.

**Interview explanation:** "Every unit test was green and the feature was still completely broken. The framework removed a header after my code. That is why I also test the built application and a real browser."

## CH-17 – An answer of "OK" for another user's data

**Module:** Ownership

**Problem:** One user must never read or change another user's records.

**Symptoms:** Adding another user's certificate to that user's own collection could answer "OK", although nothing changed.

**Root cause:** The database skipped a link that already existed before it checked the owner. The code took "nothing went wrong" as a success.

**Investigation:** A test tried every combination of own and foreign certificates and collections.

**Solution:** If nothing was added, the code now looks for the link with the current user's ID. The tables also store the owner in each link, so the database itself refuses mixed links.

**Verification:** The test now receives status 404 for every foreign combination. Foreign and unknown IDs give the same answer.

**Learning:** No data was changed, but a wrong "OK" tells a stranger that something exists. Test the combinations, not only the simple case.

**Interview explanation:** "I protect ownership twice: in every query and with foreign keys that include the user. The tests still found a case where the answer was misleading, and I fixed that too."

## CH-18 – Keyboard focus and responsive pages

**Module:** Interface and accessibility

**Problem:** The pages must work on a phone, with a keyboard and with a screen reader.

**Symptoms:** After a search, and after closing the delete dialog with Escape, the keyboard focus was lost.

**Root cause:** After a search, the focused element was replaced. For the dialog, React removed it from the page before our code closed it, so the browser could not give the focus back.

**Investigation:** The browser script asked after each step which element had the focus.

**Solution:** After a search, the focus moves to the results. The dialog is now closed in `useLayoutEffect`, which runs before React removes it. The dialog itself is the browser's own `<dialog>` element.

**Verification:** Chrome checks confirm the focus after both actions. The vault pages were measured at 1440, 820 and 360 px with very long text. **A real phone and a screen reader are still to be tested.**

**Learning:** A page can look perfect and still be unusable with a keyboard. Built-in browser elements help, but only at the right moment.

**Interview explanation:** "I check where the focus goes after every action. A mouse user would never have noticed these two problems, but a keyboard user would have been lost."

## CH-19 – Pages that Next.js keeps in memory

**Module:** Application framework

**Problem:** Next.js keeps visited pages in memory to make navigation fast. This changes how forms and menus behave.

**Symptoms:** The build stopped when the first page with a variable address was added. Forms could also keep old text after leaving the page.

**Root cause:** The menu needs the current address, which is not known during the build for such pages. And a hidden page keeps its form.

**Investigation:** The build message and the Next.js documentation explained the first problem. Browser checks covered leaving a form and returning.

**Solution:** The part of the menu that shows the current section is wrapped in `Suspense`, so the rest can be prepared earlier. Forms start again when the user leaves them, and lists are refreshed after a change.

**Verification:** The build succeeds. Chrome checks confirm that cancelled changes do not come back and that new certificates appear without a reload.

**Learning:** Fast navigation has a price: a page is not always new when it is opened.

**Interview explanation:** "The framework keeps pages alive in the background. I had to decide what should survive, such as the filters in the address, and what should not, such as an abandoned form."

## CH-20 – Security warnings in packages

**Module:** Dependencies

**Problem:** `npm audit` reported four high-severity warnings.

**Symptoms:** The suggested command, `npm audit fix --force`, would have installed Prisma 8, which does not fit (CH-01).

**Root cause:** There were only two vulnerable packages, `effect` and `mysql2`, inside the Prisma command-line tool. npm also counted the two packages that contain them.

**Investigation:** The dependency paths were followed. The running application does not use the affected code.

**Solution:** npm `overrides` select patched versions with the same major version. They were first tried in a separate copy, including a real migration.

**Verification:** `npm audit` reports 0 vulnerabilities, and all tests, checks and the build passed.

**Learning:** Read a warning before running an automatic repair. The overrides are temporary and should be removed when Prisma includes the patches.

**Interview explanation:** "I did not run the forced fix, because it would have broken our setup. I found the two real causes, tested patched versions in a copy and used overrides."

## CH-21 – Tests that gave the wrong impression

**Module:** Testing

**Problem:** A failed test is not always a mistake in the application, and a passed test is not always proof.

**Symptoms:** Examples: parallel database tests stopped with error P1017. A browser check read the wrong page and reported a missing ZIP. One early interface test sent a request to the developer's running server.

**Root cause:** The test database allowed too few connections. The browser script waited for a text that was also on the previous page. The login library had kept the original `fetch` function before the test replaced it.

**Investigation:** Each failure was reproduced alone before any application code was changed.

**Solution:** The test database allows more connections. The script waits for a text that only the right page has. The interface test replaces `fetch` before loading the library and uses an address that cannot exist. The stray request had stopped at a missing setting, before reaching the database.

**Verification:** The complete suites passed afterwards.

**Learning:** First ask whether the test or the application is wrong. Tests must never be able to reach real data.

**Interview explanation:** "I do not change the code just to make a test green. I first find out which of the two is wrong. I also make sure that a test cannot reach a real server or database."

## CH-22 – One SSL setting with two meanings

**Module:** Database

**Problem:** The connection to the database must be encrypted, and the server must prove that it is really Neon.

**Symptoms:** The driver printed a security warning about `sslmode=require` at every start.

**Root cause:** The meaning of `require` depends on the program. The current Node.js driver treats it like `verify-full` and checks the certificate. Its next major version will only encrypt, without this check. Prisma's command-line tool already works that way.

**Investigation:** Neon's documentation and the driver's code were read. Then a local PostgreSQL with a self-made certificate was used to see which program refuses a false server.

**Solution:** Both addresses in `.env.local` now say `verify-full`, which Neon recommends. `channel_binding=require` stays, and `.env.example` now shows it too. It binds the login to the encrypted connection, and this protects the Prisma commands.

**Verification:** Both connections to the dev branch are encrypted with a checked certificate, and the warning is gone. With the false certificate, the driver refused the connection. The Prisma command accepted it even with `verify-full`, and refused it only with `channel_binding=require`.

**Learning:** "Encrypted" does not mean "talking to the right server". Test what a security setting really does in each program that reads it.

**Interview explanation:** "I did not just change the setting to silence a warning. I tested it against a server with a false certificate, and learned that our app checked it but the migration tool did not. So I kept a second protection for that tool."

## Keeping this document up to date

- Add a challenge when a feature is finished, but only for a real problem or an important decision.
- Use the next free number, and do not renumber.
- Write down how it was found and how it was verified. If something was not verified, say so.
