# CareerVault Testing Documentation

| Field | Details |
|---|---|
| Purpose | Shows what was tested, how, and what still has to be tested |
| Version tested | Branch `feat/authentication`, uncommitted changes on top of commit `eb251b2` |
| Last full run | 26 December 2026, milestone review, by Claude Code. Every check in Section 2 was repeated |
| Requirements | [SRS v1.6](../SRS/CareerVault_SRS_v1.6.md) |
| Related documents | [Authentication test cases](Authentication-Test-Cases.md), [Technical challenges](CareerVault_Technical_Challenges.md) |

## 1. Summary

| Module | Test cases | Passed | Failed | Blocked | Not Run |
|---|---|---|---|---|---|
| Project foundation and setup (FND) | 7 | 7 | 0 | 0 | 0 |
| Database and Prisma configuration (DB) | 8 | 7 | 0 | 0 | 1 |
| Database schema and migrations (MIG) | 16 | 16 | 0 | 0 | 0 |
| Authentication and sessions (AUTH) | 30 | 28 | 0 | 1 | 1 |
| Rate limiting and security controls (RATE) | 11 | 10 | 0 | 0 | 1 |
| Email functionality (MAIL) | 8 | 7 | 0 | 0 | 1 |
| UI design system and responsive layouts (UI) | 13 | 12 | 0 | 0 | 1 |
| Certificate Vault: upload (UPL) | 17 | 17 | 0 | 0 | 0 |
| Certificate Vault: list, search, preview and download (VLT) | 14 | 14 | 0 | 0 | 0 |
| Certificate Vault: collections (COL) | 8 | 8 | 0 | 0 | 0 |
| Certificate Vault: editing, deletion and ZIP download (OPS) | 25 | 24 | 0 | 0 | 1 |
| Backblaze B2 storage integration (STO) | 13 | 13 | 0 | 0 | 0 |
| **Total** | **170** | **163** | **0** | **1** | **6** |

A test case describes one behaviour. Several automated tests or browser checks can support one case, so these numbers differ from the ones in Section 2.

No case is failed at the moment. Where a test failed first and led to a correction, the actual result says so.

## 2. Test execution summary

### Latest results

| Check | Result | When |
|---|---|---|
| Regular automated tests (`npm test`) | 163 of 163 passed | Final code |
| – authentication, email and limits | 50 of 50 | |
| – certificates and storage | 84 of 84 | |
| – interface code | 29 of 29 | |
| Tests against the built application (`npm run test:app`) | 18 of 18 passed | Final code |
| Chrome: editing, deletion and ZIP, with real B2 | 86 of 86 checks passed | Final code |
| Chrome: list, search, preview and collections, with real B2 | 69 of 69 checks passed | Final code |
| Chrome: upload form, with real B2 | 52 of 52 checks passed | Final code |
| Chrome: login pages | 76 of 76 checks passed | Final code |
| Chrome: sessions and logout | 75 of 75 checks passed | Final code |
| TypeScript, ESLint, production build | No errors | Final code |
| `npm audit` | 0 vulnerabilities | Final code |

### How the automated tests grew

These are repeated runs of **one growing test suite**. Do not add them together.

| Stage | Regular tests | Built application |
|---|---|---|
| Login on the server | 45 | – |
| Login pages | 57 | – |
| Route protection | 60 | 9, then 12 |
| Certificate tables | 72 | 12 |
| File storage and upload code | 98 | 15 |
| Upload policy | 104 | 15 |
| Permanent deletion in B2 | 110 | 15 |
| Upload form | 114 | 16 |
| List, search and collections | 133 | 17 |
| Editing, deletion and ZIP | **163** | **18** |

### How to repeat the tests

| Command | What it does |
|---|---|
| `npm test` | Regular tests with a temporary database. Never uses Neon or B2 |
| `npm run test:app` | Builds the application, starts it and sends real requests |
| `npm run lint` | ESLint |
| `npm run build` | TypeScript check and production build |

In PowerShell, use `npm.cmd` if `npm` is blocked. The Chrome scripts are **not** in the repository, because they need extra packages. Follow the steps of a case by hand to repeat it.

### Test environment

Windows 11, Node.js 24.19, Chrome without a visible window, and temporary PostgreSQL databases. Automated tests use PGlite, a small PostgreSQL that runs inside the test process. Chrome runs used a separate temporary PostgreSQL server.

## 3. Important security checks

| Risk | Protection | Test cases |
|---|---|---|
| A user reads or changes another user's records | Every query contains the user from the session. Foreign records look like missing ones | MIG-015, VLT-009, COL-007, OPS-023 |
| Private pages open without a login | A check before the page and a real check inside every page | AUTH-019 to AUTH-021 |
| A stolen or copied session | The token is hidden from scripts, and logout deletes the session on the server | AUTH-018, AUTH-023 |
| Another website sends requests in the user's name | The origin of every change is checked | AUTH-025, UPL-012, COL-008, OPS-024 |
| Guessing passwords | Limits per email and IP address, also for simultaneous attempts | RATE-004 to RATE-006 |
| Finding out who has an account | The same answer for login, reset and resend. Registration tells it on purpose (FR-41) | AUTH-008, AUTH-010, AUTH-012, RATE-007 |
| Dangerous uploads | Type from the contents, size limit on the server | UPL-005 to UPL-007 |
| Leaked file links | Signed links that stop after 5 minutes | STO-003, STO-004 |
| Secrets in the browser, logs or Git | Automatic searches | FND-005, FND-006, STO-011 |

## 4. External service verification

| Service | Verified for real | Not verified |
|---|---|---|
| Neon (PostgreSQL), dev branch | Both connections, three migrations, tables and rules | The production branch, on purpose |
| Backblaze B2 | Upload, signed download, preview, refused links, permanent deletion of all versions, ZIP with several files | A ZIP near 100 MB, many users at once |
| Resend (email) | Nothing. Only made-up answers were used | Delivery to a real inbox |
| Google sign-in | Nothing, because it is not built | Everything |
| Hosting service | Nothing, because the application is not deployed | IP addresses, time and memory limits |

## 5. Implementation and test status

| Feature | Implemented | Tested |
|---|---|---|
| Email and password login, verification, reset, sessions, logout | Yes | Yes. Real email delivery is not tested |
| Google sign-in | No | Blocked |
| Certificate Vault: upload, list, search, filters, preview, download, editing, deletion, collections, ZIP | Yes | Yes. A ZIP near 100 MB is not tested |
| AI extraction from certificates ("Should" in the SRS) | No | – |
| Dashboard page after login | Yes | Yes |
| Dashboard prompt to complete the Career Profile (FR-42) | No. It needs the Career Profile | – |
| Career Profile | Only its tables and date rules | Tables only |
| Resume Studio, Job Description Analyzer, Application Tracker | No, placeholder pages | Only that the pages open and need a login |

## 6. How to read the test cases

**Status**

| Status | Meaning |
|---|---|
| Passed | It was carried out, and the result was as expected |
| Failed | It was carried out, and the result was wrong |
| Blocked | It cannot be carried out yet |
| Not Run | It is documented but was not carried out |

**Test type** names the most important kind. The remarks name other tests for the same case.

| Type | Cases | Meaning |
|---|---|---|
| Unit | 16 | One piece of code alone |
| Integration | 42 | Several parts together, for example a request, the database and the storage |
| Database | 17 | Tables, rules and migrations |
| Browser | 47 | A real Chrome uses the built application |
| Security | 43 | Tries to misuse the application |
| Build | 4 | TypeScript, ESLint, build and schema tools |
| Regression | 1 | Makes sure that something finished stays unchanged |

"Regression" is rarely the main type, because every automated test also works as a regression test: the whole suite runs again after each change.

**Remarks** name the test file, or point to a challenge (CH) in the [technical challenges](CareerVault_Technical_Challenges.md). "Browser" cases without a file name were checked only by a Chrome script. "As expected" means that the actual result was the expected result.

## 7. Project foundation and setup

The Next.js application, its tools and its settings.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| FND-001 | Project foundation and setup | Production build | Dependencies installed | Run `npm run build` | Whole project | The build finishes without errors | The build finished without errors | Passed | Build | Last run on the final Certificate Vault code |
| FND-002 | Project foundation and setup | TypeScript check | None | Run `npx tsc --noEmit` | Source and tests | No type errors | No type errors | Passed | Build | – |
| FND-003 | Project foundation and setup | ESLint check | None | Run `npx eslint .` | Source and tests | No errors or warnings | No errors or warnings | Passed | Build | – |
| FND-004 | Project foundation and setup | Known security problems in dependencies | None | Run `npm audit` | `package-lock.json` | No known vulnerabilities | 0 vulnerabilities | Passed | Security | Two were fixed earlier with npm `overrides` (challenge CH-20) |
| FND-005 | Project foundation and setup | Secrets stay out of Git | `.env.local` exists | Ask Git whether the file is ignored | `.env.local` | Git ignores the file | Git ignores the file | Passed | Security | – |
| FND-006 | Project foundation and setup | Browser files contain no storage code or secrets | A production build | Search every script that browsers download | `STORAGE_`, `AWS4`, `storageKey` and the test secret key | None is found | None was found | Passed | Security | `tests/app/protected-routes.test.ts` |
| FND-007 | Project foundation and setup | All six sections open | Logged in | Open each section by its address | Dashboard, Career Vault, Resume Studio, Job Description Analyzer, Application Tracker, Profile | Every section opens | All six opened | Passed | Integration | `tests/app/protected-routes.test.ts`. Four of these pages are still placeholders |

## 8. Database and Prisma configuration

The connection to Neon was only checked with harmless queries. No automated test uses Neon.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| DB-001 | Database and Prisma configuration | Both Neon connections work | `.env.local` has both addresses | Run `npm run db:check` | Pooled `DATABASE_URL`, direct `DIRECT_URL` | Both answer a test query | Both answered | Passed | Integration | Repeated in the milestone review |
| DB-002 | Database and Prisma configuration | Two pooled addresses are noticed | `DIRECT_URL` wrongly contains `-pooler` | Run `npm run db:check` | The developer's first settings | A warning names the wrong setting | `[WARN] DIRECT_URL should be Neon's direct address.` | Passed | Integration | A real mistake, corrected afterwards (CH-02) |
| DB-003 | Database and Prisma configuration | Both addresses lead to the dev branch | Before a migration | Ask the database itself for its branch ID on both addresses | Neon dev branch | Both report the dev branch | Both reported the dev branch | Passed | Database | Repeated before each of the three migrations |
| DB-004 | Database and Prisma configuration | Prisma schema is valid | None | Run `prisma validate` and `prisma generate` | `prisma/schema.prisma` | Both succeed | Both succeeded | Passed | Build | – |
| DB-005 | Database and Prisma configuration | Sessions end on time only with a UTC database | A temporary database set to India time | Use a session whose end time has passed | Expired session | The time zone problem is understood, and Neon is not affected | The India-time database kept expired sessions alive. Neon reported GMT, so it is not affected | Passed | Database | Explained in CH-06. Every future database must use UTC |
| DB-006 | Database and Prisma configuration | The production database works | Migrations applied to the production branch | Apply the migrations and run the checks | Neon production branch | Tables exist and both connections work | Not carried out. The production branch was deliberately not touched | Not Run | Database | Needed before the first release |
| DB-007 | Database and Prisma configuration | The application checks Neon's certificate | `sslmode=verify-full` in both addresses | Connect with the application's driver and read the state of the connection | Pooled and direct address | Encrypted, certificate checked, no driver warning | TLS 1.3, certificate verified on both, and the warning is gone | Passed | Security | Neon dev branch, read only (CH-22) |
| DB-008 | Database and Prisma configuration | A server with a false certificate | A local PostgreSQL with a self-made certificate | Connect with the driver and with `prisma migrate status` | `require`, `verify-full`, `channel_binding=require` | The driver refuses it, and the behaviour of Prisma commands is known | The driver refused it in both modes. Prisma commands accepted it in both modes, and refused it only with `channel_binding=require` | Passed | Security | A one-time script, not in the repository (CH-22) |

## 9. Database schema and migrations

The tests apply the real migration files to a temporary PostgreSQL database.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| MIG-001 | Database schema and migrations | First migration on the dev branch | Empty dev branch | Run `prisma migrate deploy`, then check tables and rules | `20261224151921_accounts_and_career_profile` | 10 tables, 8 foreign keys and 16 date rules exist | All were present | Passed | Database | Carried out on Neon dev |
| MIG-002 | Database schema and migrations | Second migration keeps earlier tables | First migration applied | Take a snapshot, migrate, compare | `20261224185228_rate_limit` | Only the `rateLimit` table is new | The 10 earlier tables were identical before and after | Passed | Database | Carried out on Neon dev |
| MIG-003 | Database schema and migrations | Third migration keeps earlier tables | Two migrations applied | Take a snapshot, migrate, compare | `20261226120000_certificate_vault` | Only three tables are new | The 11 earlier tables had the same structure and rows | Passed | Database | Carried out on Neon dev |
| MIG-004 | Database schema and migrations | Schema, migrations and database agree | All migrations applied | Run `prisma migrate status` and `prisma migrate diff` | Neon dev branch | Up to date and no difference | "Database schema is up to date!" and "No difference detected" | Passed | Database | Prisma cannot see `CHECK` rules, so these were confirmed directly |
| MIG-005 | Database schema and migrations | Migration files are unchanged | Files applied to Neon | Compare the SHA-256 of the file, the Git version and the value stored in Neon | First and second migration | All values match | The first file differed because of Windows line endings. After the correction, all matched | Passed | Regression | CH-03 |
| MIG-006 | Database schema and migrations | Date rules of career records | A temporary PostgreSQL | Insert valid and impossible dates | 55 cases, including leap years and mixed precision | Impossible dates are refused | 55 of 55 behaved as expected | Passed | Database | A one-time script. It is **not** in the repository |
| MIG-007 | Database schema and migrations | Minimum certificate record | A user | Save a certificate without optional details | Title, category and file details only | It is saved | It was saved | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-008 | Database schema and migrations | Categories and academic details | A user | Save each category, then year and semester separately | 8 approved categories | Exactly eight categories exist, and year and semester do not need each other | As expected | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-009 | Database schema and migrations | Issue date with its precision | A user | Save a day, a month and a year | Dates with `DAY`, `MONTH` and `YEAR` | The precision is kept, and contradictions are refused | As expected | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-010 | Database schema and migrations | Impossible file details | A user | Insert wrong values directly | Wrong size and SHA-256 format | The database refuses them | Refused | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-011 | Database schema and migrations | Exact copies are allowed | A saved certificate | Save the same fingerprint again | Two equal SHA-256 values | Both are kept and can be found per user | As expected | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-012 | Database schema and migrations | Collection names | Two users | Save similar names | Different capital letters and extra spaces | Unique for each user, not for everyone | As expected | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-013 | Database schema and migrations | Several collections for one certificate | A certificate and collections | Add it to several collections, and twice to one | Memberships | Once in each collection | As expected | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-014 | Database schema and migrations | Deleting a certificate row | A certificate with memberships | Delete the row | One certificate | Only its memberships go too | As expected | Passed | Database | `tests/certificates/schema.test.ts` |
| MIG-015 | Database schema and migrations | Different users cannot be connected | Two users | Put one user's certificate into the other's collection | Foreign IDs | The database refuses it | Refused | Passed | Security | `tests/certificates/schema.test.ts` |
| MIG-016 | Database schema and migrations | Deleting an account | Two users with vaults | Delete one user | One account | Only that user's vault goes | As expected | Passed | Database | `tests/certificates/schema.test.ts`. Checks the database rows only, not the stored files |

## 10. Authentication and sessions

This is a condensed view. [Authentication-Test-Cases.md](Authentication-Test-Cases.md) has 64 smaller cases for the same behaviour, so **do not add the two numbers together**. The browser results were repeated on the final code in the milestone review (76 of 76 and 75 of 75 checks).

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| AUTH-001 | Authentication and sessions | Register with valid details | The email has no account | Submit the registration form | Name, email, password | An unverified account, one email and no session | As expected | Passed | Browser | `tests/auth/auth.test.ts`. Details: AUTH-REG-001 in the authentication document. |
| AUTH-002 | Authentication and sessions | Register with missing or wrong details | None | Submit empty and wrong values | `ana@home`, password `short` | Each wrong field explains itself | As expected | Passed | Browser | `tests/auth/auth.test.ts`, `tests/ui/auth-forms.test.ts`. Details: AUTH-REG-002 in the authentication document. |
| AUTH-003 | Authentication and sessions | Password length limits | None | Register with four lengths | 7, 8, 128 and 129 characters | Only 8 to 128 are accepted | 7 and 129 were refused, 8 and 128 accepted | Passed | Integration | `tests/auth/auth.test.ts` |
| AUTH-004 | Authentication and sessions | Register an existing email | The email is registered | Register again | Other capital letters | A clear message and no second account | As expected | Passed | Browser | `tests/auth/auth.test.ts`. Details: AUTH-REG-004 in the authentication document. |
| AUTH-005 | Authentication and sessions | Two registrations at the same moment | The email has no account | Send both together | The same email twice | One account, and the other request gets a clear error | As expected | Passed | Integration | `tests/auth/auth.test.ts`. This once gave a false "success" (CH-10) |
| AUTH-006 | Authentication and sessions | Registration is saved completely or not at all | The password cannot be saved | Register | A caused database failure | No account is left behind | No account was left | Passed | Integration | `tests/auth/auth.test.ts` |
| AUTH-007 | Authentication and sessions | Verification link | An unverified account | Open a valid, an expired and a changed link | Links up to and after 24 hours | Only the valid link works, and it does not log in | As expected | Passed | Browser | `tests/auth/auth.test.ts`. Details: AUTH-REG-005 and 006 in the authentication document. |
| AUTH-008 | Authentication and sessions | Ask for a new verification link | None | Ask with several addresses | Unverified, verified and unknown email | The same answer, and an email only for the unverified account | As expected | Passed | Security | `tests/auth/auth.test.ts` |
| AUTH-009 | Authentication and sessions | Log in | A verified account | Submit correct details | Email and password | A session starts and the dashboard opens | As expected | Passed | Browser | `tests/auth/auth.test.ts`. Details: AUTH-LGN-001 in the authentication document. |
| AUTH-010 | Authentication and sessions | Failed login reveals nothing | None | Try a wrong password and an unknown email | Two wrong logins | The same message for both | The same message for both | Passed | Security | `tests/auth/auth.test.ts`. Details: AUTH-LGN-002 in the authentication document. |
| AUTH-011 | Authentication and sessions | Login before verification | An unverified account | Log in correctly | Correct password | Refused, with a way to get a new link | As expected | Passed | Browser | `tests/auth/auth.test.ts` |
| AUTH-012 | Authentication and sessions | Ask for a password reset | None | Ask for several addresses | Password account, account without a password, unknown email | The same answer. Only a password account gets an email | As expected | Passed | Security | `tests/auth/auth.test.ts` |
| AUTH-013 | Authentication and sessions | Use a reset link | A valid link | Set a new password, then log in with both | Old and new password | Only the new password works, and all sessions end | As expected | Passed | Browser | `tests/auth/auth.test.ts`. Details: AUTH-PWD-002 and 006 in the authentication document. |
| AUTH-014 | Authentication and sessions | Reset link: used twice, too old | A used link and one older than 1 hour | Use the links, also twice at the same moment | Reset links | Each link works once and for 1 hour | As expected | Passed | Security | `tests/auth/auth.test.ts` |
| AUTH-015 | Authentication and sessions | A reset does not verify the email | An unverified account | Reset, then log in | New password | Login still asks for verification | As expected | Passed | Integration | `tests/auth/auth.test.ts` |
| AUTH-016 | Authentication and sessions | Session length | Logged in | Use the session on day 6 and 12, then wait | 7 days | Use extends it, and 7 unused days end it | As expected | Passed | Integration | `tests/auth/auth.test.ts` |
| AUTH-017 | Authentication and sessions | Session and cookie are extended together | 2 days left | Open a page, then let the browser check the session | One session | Only the check extends, and it renews both | As expected | Passed | Integration | `tests/app/protected-routes.test.ts` |
| AUTH-018 | Authentication and sessions | The session token is hidden from scripts | Logged in | Search answers, page and browser storage | Session token | It is only in an `HttpOnly` cookie | Found nowhere else | Passed | Security | `tests/auth/auth.test.ts` |
| AUTH-019 | Authentication and sessions | Private pages without a session | Logged out | Open all sections and addresses below them | Six sections | Each leads to `/login` without private content | Status 307 to `/login` | Passed | Security | `tests/app/protected-routes.test.ts` |
| AUTH-020 | Authentication and sessions | Fake, expired and revoked sessions | Prepared cookies | Open all six sections | Made-up, changed, expired and deleted sessions | No private content is sent | All were refused | Passed | Security | `tests/app/protected-routes.test.ts` |
| AUTH-021 | Authentication and sessions | A new page cannot be left unprotected | None | Compare the protected routes with the menu, and search every page for the session check | All workspace pages | Everything is covered | Everything was covered | Passed | Security | `tests/auth/route-protection.test.ts` |
| AUTH-022 | Authentication and sessions | Login page while logged in, or with an old cookie | Logged in, then an old cookie | Open `/login` and `/register` | Both pages | The dashboard opens, and an old cookie shows the form without a redirect loop | As expected | Passed | Integration | `tests/app/protected-routes.test.ts` |
| AUTH-023 | Authentication and sessions | Log out | Two devices and another user | Log out on one device | Three sessions | Only that session ends, and a copied cookie stops working | As expected | Passed | Security | `tests/app/protected-routes.test.ts` |
| AUTH-024 | Authentication and sessions | Logout in the browser | Logged in | Log out with two tabs, press Back, and lose the connection | Two tabs, offline mode | Both tabs leave, Back shows nothing private, and a failure is not called a success | As expected | Passed | Browser | Details: AUTH-LOG-003, LOG-004 and URL-002 in the authentication document. |
| AUTH-025 | Authentication and sessions | Requests from another website | Logged in | Send a logout and a foreign return address | Another website's address | Refused | Refused, and the session stayed | Passed | Security | `tests/auth/auth.test.ts`, `tests/app/protected-routes.test.ts` |
| AUTH-026 | Authentication and sessions | Addresses cannot control redirects or text | None | Add a website and HTML to the address | `next`, `returnTo`, `redirect`, `callbackURL`, `url`, `status` | They are ignored | Ignored | Passed | Security | `tests/app/protected-routes.test.ts` |
| AUTH-027 | Authentication and sessions | Unused login functions are closed | None | Call unused endpoints | Linking, changing email and user | They are not available | Status 404 | Passed | Security | `tests/auth/auth.test.ts` |
| AUTH-028 | Authentication and sessions | Unusual requests and a weak secret | None | Send wrong data types, then start with a short secret | Wrong types, secret under 32 characters | Refused without a crash | Refused | Passed | Security | `tests/auth/auth.test.ts` |
| AUTH-029 | Authentication and sessions | Google sign-in | Google credentials and the finished feature | Log in with Google | A Google account | FR-38 to FR-40 are met | Cannot be tested, because the feature is not built | Blocked | Browser | Blocked until the feature exists |
| AUTH-030 | Authentication and sessions | Real browsers, password manager and screen reader | A person with these tools | Follow AUTH-MAN-003, 005 and 006 | Firefox, Edge, NVDA or Narrator | Login and logout work | Not carried out | Not Run | Browser | Manual |

## 11. Rate limiting and security controls

A period starts with the first attempt and ends after a fixed time.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| RATE-001 | Rate limiting and security controls | Exactly the maximum is allowed | No earlier attempts | Make 5 attempts | Limit 3 in 60 seconds | 3 allowed, 2 refused, with the time to wait | As expected | Passed | Integration | `tests/auth/rate-limit.test.ts` |
| RATE-002 | Rate limiting and security controls | The exact end of a period | The limit is reached | Try 1 ms before and exactly at the end | 59,999 ms and 60,000 ms | Refused, then allowed | As expected | Passed | Integration | `tests/auth/rate-limit.test.ts`. Boundary case |
| RATE-003 | Rate limiting and security controls | Later attempts do not extend a period | One attempt | Try again after 50 seconds, then at 60 seconds | Fixed period | A new period starts at 60 seconds | As expected | Passed | Integration | `tests/auth/rate-limit.test.ts` |
| RATE-004 | Rate limiting and security controls | Attempts at the same moment | No earlier attempts | Send 20 attempts together, twice | Limit 3 | Exactly 3 pass each time | Exactly 3 passed | Passed | Security | `tests/auth/rate-limit.test.ts`. An earlier run on a temporary PostgreSQL 18 with 20 connections also passed |
| RATE-005 | Rate limiting and security controls | Login limits | None | Log in from one and from many IP addresses | 5 a minute for email and IP, 60 in 10 minutes for the email | Both limits apply, and refused attempts do not use up the wider limit | As expected | Passed | Security | `tests/auth/rate-limit.test.ts`, `tests/auth/auth.test.ts` |
| RATE-006 | Rate limiting and security controls | Limits cannot be avoided | None | Change the email, then the IP address | Registration, reset, resend and login | Each way is stopped at its limit | As expected | Passed | Security | `tests/auth/auth.test.ts` |
| RATE-007 | Rate limiting and security controls | Unknown emails are limited like real ones | None | Repeat with an unknown email | Unknown email | The limit does not reveal whether an account exists | The same behaviour | Passed | Security | `tests/auth/auth.test.ts` |
| RATE-008 | Rate limiting and security controls | Counters hold no readable emails or tokens | Several attempts | Read the table | Emails and reset links | Neither can be read | Neither was readable | Passed | Security | `tests/auth/auth.test.ts`, `tests/auth/rate-limit.test.ts` |
| RATE-009 | Rate limiting and security controls | Different keys are independent | One key at its limit | Use another key | Two keys | The other key is allowed | Allowed | Passed | Integration | `tests/auth/rate-limit.test.ts` |
| RATE-010 | Rate limiting and security controls | Old counters are removed | Old and recent counters | Run the cleanup | Exactly 10 minutes old and 1 ms younger | Only the old one is removed | As expected | Passed | Integration | `tests/auth/rate-limit.test.ts` |
| RATE-011 | Rate limiting and security controls | The real visitor's IP address behind a host | A deployed version | Check which IP address the application sees | The hosting service's headers | The visitor's own address is counted | Not carried out, because the application is not deployed | Not Run | Security | Check at the first deployment |

## 12. Email functionality

**No real email has been sent.** Automated tests use made-up answers from Resend, and browser runs caught the emails.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| MAIL-001 | Email functionality | Send one email | Sending is configured | Send an email | Made-up answer 200 | One correct request to Resend | As expected | Passed | Unit | `tests/auth/email.test.ts` |
| MAIL-002 | Email functionality | Temporary failure | Resend fails twice | Send an email | Network error, 503, then 200 | Three tries with the same idempotency key | As expected | Passed | Unit | `tests/auth/email.test.ts`. The key prevents a second email |
| MAIL-003 | Email functionality | Continuing failure | Resend fails | Send an email | 500, 429, 500 | Stops after 3 tries, and the error reveals nothing private | As expected | Passed | Unit | `tests/auth/email.test.ts` |
| MAIL-004 | Email functionality | A failure that cannot be repaired | A wrong API key | Send an email | 401 | No second try | One request | Passed | Unit | `tests/auth/email.test.ts` |
| MAIL-005 | Email functionality | No API key | None | Send in development and in production mode | No key | Development prints the link, and production reports an error | As expected | Passed | Unit | `tests/auth/email.test.ts` |
| MAIL-006 | Email functionality | Verification email fails | Sending fails | Register | A new account | The account stays, and the page offers another try | As expected | Passed | Browser | `tests/auth/auth.test.ts`. Details: AUTH-REG-008 in the authentication document. |
| MAIL-007 | Email functionality | Reset email fails | Sending fails | Ask for a reset | A real account | The answer does not change, and the failure is logged | As expected | Passed | Integration | `tests/auth/auth.test.ts` |
| MAIL-008 | Email functionality | Real emails arrive | A Resend key and a verified sender | Register and reset with a real address | A real inbox | Both emails arrive, and their links work | Not carried out | Not Run | Integration | External service. AUTH-MAN-002 |

## 13. UI design system and responsive layouts

Shared form components, messages and page layouts.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| UI-001 | UI design system and responsive layouts | Labels, hints and errors are connected | None | Look at the produced HTML | Text, email, file, dropdown and date fields | Screen readers can match each label, hint and error to its field | As expected | Passed | Unit | `tests/ui/form-components.test.tsx` |
| UI-002 | UI design system and responsive layouts | Password field and loading button | None | Look at the produced HTML | Password and button | The password starts hidden, and loading keeps the tab order | As expected | Passed | Unit | `tests/ui/form-components.test.tsx` |
| UI-003 | UI design system and responsive layouts | Form values stay out of the address | None | Look at the form's HTML | Form | Values never go into the address | As expected | Passed | Security | `tests/ui/form-components.test.tsx` |
| UI-004 | UI design system and responsive layouts | Only errors interrupt a screen reader | None | Compare message types | Error and success message | Only errors interrupt | As expected | Passed | Unit | `tests/ui/form-components.test.tsx` |
| UI-005 | UI design system and responsive layouts | Confirmation dialog | None | Look at the produced HTML | Dialog | It has a name and a description, and Cancel comes first | As expected | Passed | Unit | `tests/ui/form-components.test.tsx` |
| UI-006 | UI design system and responsive layouts | Keyboard use of the dialog | A certificate | Open with Enter, press Tab several times, then Escape | Delete dialog | Focus starts on Cancel, and Escape closes and returns the focus | Focus was lost at first. After the fix, it returned to the button | Passed | Browser | CH-18 |
| UI-007 | UI design system and responsive layouts | Focus after a search | Certificates | Search, then clear the search | Search form | Focus moves to the results | As expected | Passed | Browser | Lost at first, then fixed (CH-18) |
| UI-008 | UI design system and responsive layouts | Layout of the vault pages | Very long text without spaces | Open list, collections, details, edit page and both dialogs in three sizes | 1440, 820 and 360 px | Nothing is wider than the screen, one main heading, controls at least 44 px high | As expected | Passed | Browser | Checkboxes were not part of the 44 px check |
| UI-009 | UI design system and responsive layouts | Layout of the upload form | None | Open the form with errors in three sizes | 1440, 820 and 360 px | The same rules | As expected | Passed | Browser | – |
| UI-010 | UI design system and responsive layouts | Layout of the login pages | None | Open them in several widths | 320 to 1440 px | Nothing is cut off | As expected | Passed | Browser | Details: AUTH-ERR-006 in the authentication document. |
| UI-011 | UI design system and responsive layouts | Contrast of the delete button | None | Measure the text and button colours | Red button | At least 4.5 to 1 | At least 4.5 to 1 | Passed | Browser | Only this pair was measured in this run |
| UI-012 | UI design system and responsive layouts | Clear message for every failure | None | Give each possible answer to the browser code | Server error, no connection, unreadable answer | Each one has a clear message | As expected | Passed | Unit | `tests/ui/auth-forms.test.ts`, `tests/ui/certificate-upload.test.ts` |
| UI-013 | UI design system and responsive layouts | Real phone and screen reader | A deployed version | Use the vault on a phone and with a screen reader | Android or iPhone, NVDA or Narrator | Everything is readable and usable | Not carried out | Not Run | Browser | Manual |

## 14. Certificate Vault: upload

Browser runs used a temporary database and the real B2 bucket.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| UPL-001 | Vault: upload | Upload with all details | Logged in | Fill in the form and save | PDF of about 200 KB with a Malayalam file name | File and details are saved exactly | As expected | Passed | Browser | `tests/certificates/certificate-files.test.ts` covers the same on the server |
| UPL-002 | Vault: upload | Upload with required details only | Logged in | Save without optional details | PNG, title, category | It is saved, and optional details stay empty | As expected | Passed | Browser | – |
| UPL-003 | Vault: upload | Missing details | None | Save the empty form | Nothing | All mistakes appear together, and nothing is sent | As expected | Passed | Browser | `tests/ui/certificate-upload.test.ts`, `tests/certificates/certificate-files.test.ts` |
| UPL-004 | Vault: upload | Supported formats | None | Check each format | PDF, JPG, JPEG, PNG | Accepted, with the type taken from the contents | As expected | Passed | Unit | `tests/certificates/upload-checks.test.ts` |
| UPL-005 | Vault: upload | Unsupported or pretended formats | None | Choose wrong files | `notes.txt`, `program.exe`, an HTML page named `fake.pdf` | Refused with a reason | As expected | Passed | Security | `tests/certificates/upload-checks.test.ts`, `tests/certificates/certificate-files.test.ts`, and in the browser |
| UPL-006 | Vault: upload | File size limit | Logged in | Upload around the limit | 0 bytes, exactly 4 MB, 4 MB + 1 byte, 6 MB | Only exactly 4 MB is accepted | As expected | Passed | Integration | `tests/certificates/upload-checks.test.ts`, `tests/app/protected-routes.test.ts`. Boundary case |
| UPL-007 | Vault: upload | A huge request is refused before reading | Logged in | Send a large or missing size | 99,999,999 bytes, no size | Status 413 or 411, and the content is not read | As expected | Passed | Security | `tests/certificates/certificate-files.test.ts` |
| UPL-008 | Vault: upload | Impossible dates and choices | None | Send wrong details | 31 April, semester 9, unknown category | Refused with a reason | As expected | Passed | Unit | `tests/certificates/upload-checks.test.ts`, `tests/ui/certificate-upload.test.ts` |
| UPL-009 | Vault: upload | Exact copy | The file is already saved | Upload it again, cancel, then keep both | The same file under another name | A warning, and the user decides | As expected | Passed | Browser | `tests/certificates/certificate-files.test.ts` |
| UPL-010 | Vault: upload | Another user's copy | Ana has the file | Ben uploads it | The same file | Ben gets no warning | No warning | Passed | Security | `tests/certificates/certificate-files.test.ts`, and in the browser |
| UPL-011 | Vault: upload | The browser cannot choose the owner | Logged in as Ana | Send extra values | `userId`, `storageKey`, `sha256` | They are ignored | Ignored | Passed | Security | `tests/certificates/certificate-files.test.ts` |
| UPL-012 | Vault: upload | No session or another website | None | Upload | No session, foreign origin | Status 401 or 403, and nothing is saved | As expected | Passed | Security | `tests/certificates/certificate-files.test.ts`, `tests/app/protected-routes.test.ts` |
| UPL-013 | Vault: upload | Storage fails | Storage answers 500 | Upload | A valid file | Status 503 and no record | As expected | Passed | Integration | `tests/certificates/certificate-files.test.ts` |
| UPL-014 | Vault: upload | The database fails after the file is stored | The account disappears | Upload | A valid file | The file is removed, and the log holds nothing private | As expected | Passed | Integration | `tests/certificates/certificate-files.test.ts` |
| UPL-015 | Vault: upload | The database's answer gets lost | The record was saved | Upload | A caused connection failure | The certificate and its file stay | As expected | Passed | Integration | `tests/certificates/certificate-files.test.ts` (CH-14) |
| UPL-016 | Vault: upload | The cleanup fails too | Database and storage fail | Upload | Two failures | A second try, then a log entry about a possible leftover | As expected | Passed | Integration | `tests/certificates/certificate-files.test.ts` |
| UPL-017 | Vault: upload | No connection, or the session ended | The form is filled in | Save | Offline mode, deleted session | A clear message, and typed text stays | As expected | Passed | Browser | Keeping the text was checked for the lost connection |

## 15. Certificate Vault: list, search, preview and download

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| VLT-001 | Vault: list, search, preview and download | The list | Three certificates | Open the Career Vault | Different details | Newest first, and only known details are shown | As expected | Passed | Browser | `tests/certificates/vault.test.ts`, `tests/ui/certificate-vault.test.tsx` |
| VLT-002 | Vault: list, search, preview and download | Empty vault and no results | None, then a search without matches | Open the page | `zzz` | A helpful message for each | As expected | Passed | Browser | – |
| VLT-003 | Vault: list, search, preview and download | Search | Certificates | Search by words | `python univ`, Malayalam words | Every word must be in the title or issuer | As expected | Passed | Browser | `tests/certificates/vault.test.ts` |
| VLT-004 | Vault: list, search, preview and download | Special characters in a search | Certificates | Search for them | `%`, `_`, `\`, `' OR 1=1 --` | They are treated as normal text | As expected | Passed | Security | `tests/certificates/vault.test.ts` |
| VLT-005 | Vault: list, search, preview and download | Filters | Certificates and a collection | Use each filter alone and together | Category, year, semester, collection | Only matching certificates | As expected | Passed | Browser | `tests/certificates/vault.test.ts` |
| VLT-006 | Vault: list, search, preview and download | Filters that make no sense | None | Change the address by hand | Repeated, unknown and very long values | They are ignored | As expected | Passed | Unit | `tests/certificates/vault.test.ts` |
| VLT-007 | Vault: list, search, preview and download | Back button | A filtered list | Filter twice, then press Back | Semester, then category | The earlier results and fields return | As expected | Passed | Browser | – |
| VLT-008 | Vault: list, search, preview and download | Details page | A certificate | Open it | All details | All details appear, and the page holds no storage key | As expected | Passed | Browser | `tests/certificates/vault.test.ts`, `tests/app/protected-routes.test.ts` |
| VLT-009 | Vault: list, search, preview and download | Another user's records | Two users | Open and filter with foreign IDs | Certificate and collection of the other user | They look like records that do not exist | As expected | Passed | Security | `tests/certificates/vault.test.ts`, `tests/certificates/certificate-files.test.ts`, `tests/app/protected-routes.test.ts` |
| VLT-010 | Vault: list, search, preview and download | Preview | A PDF and an image | Open the details page | Real B2 files | Both appear | Both appeared | Passed | Browser | `tests/certificates/certificate-files.test.ts` |
| VLT-011 | Vault: list, search, preview and download | The preview fails | A caused failure | Open an image | Status 503 | A message explains it | As expected | Passed | Browser | Checked with an image only |
| VLT-012 | Vault: list, search, preview and download | Download | A certificate | Download the original | PDF with a Malayalam name | The same bytes and the original name | Identical | Passed | Browser | `tests/certificates/certificate-files.test.ts`, `tests/app/protected-routes.test.ts` |
| VLT-013 | Vault: list, search, preview and download | Files without permission | A certificate | Ask without a session and as another user | Download and preview | Status 401 or 404, and no link | As expected | Passed | Security | `tests/certificates/certificate-files.test.ts`, `tests/app/protected-routes.test.ts` |
| VLT-014 | Vault: list, search, preview and download | Fresh list after a change | A new certificate | Upload, then open the list from the menu | One certificate | It is there without a reload | As expected | Passed | Browser | – |

## 16. Certificate Vault: collections

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| COL-001 | Vault: collections | Create and rename | Logged in | Create, then rename | `My Internships`, `Technical skills` to `Coding` | Both work, and the list stays sorted | As expected | Passed | Browser | `tests/certificates/vault.test.ts` |
| COL-002 | Vault: collections | A name that is taken | A collection | Use a similar name | ` my   internships ` | Refused with a clear message | As expected | Passed | Browser | `tests/certificates/vault.test.ts` |
| COL-003 | Vault: collections | The same name at the same moment | None | Create three together | `Mine`, `MINE`, ` mine ` | Only one is created | One 201, two 409 | Passed | Integration | `tests/certificates/vault.test.ts` |
| COL-004 | Vault: collections | Unusable names | None | Send wrong names | Empty, a number, 100 and 101 characters | Only the 100 characters are accepted | As expected | Passed | Integration | `tests/certificates/vault.test.ts`. Boundary case |
| COL-005 | Vault: collections | Several collections | A certificate | Add it to two, then remove it from one | Two collections | Counts are right, and the certificate stays | As expected | Passed | Browser | `tests/certificates/vault.test.ts` |
| COL-006 | Vault: collections | Change without a connection | Offline | Tick a collection | Offline mode | A message, and the tick goes back | As expected | Passed | Browser | – |
| COL-007 | Vault: collections | Another user's collections | Two users | Rename, add and remove | Foreign IDs in every combination | Status 404 for renaming and adding, and nothing changes | As expected | Passed | Security | `tests/certificates/vault.test.ts`, `tests/app/protected-routes.test.ts`. One combination answered "OK" at first (CH-17) |
| COL-008 | Vault: collections | No session or another website | None | Send every change | No session, foreign origin | Status 401 or 403 | As expected | Passed | Security | `tests/certificates/vault.test.ts` |

## 17. Certificate Vault: editing, deletion and ZIP download

Browser runs used a temporary database and the real B2 bucket.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| OPS-001 | Vault: editing, deletion and ZIP download | Edit all details | A certificate in a collection | Change every detail | New title, category, issuer, date, year and semester | Only the details change. File and collections stay | As expected | Passed | Browser | `tests/certificates/certificate-changes.test.ts` |
| OPS-002 | Vault: editing, deletion and ZIP download | Empty the optional details | All details filled in | Save only title and category | Empty fields | They are emptied | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts` |
| OPS-003 | Vault: editing, deletion and ZIP download | Wrong details while editing | A certificate | Save wrong details | Empty title, 31 June, semester 9 | All mistakes appear together, and nothing changes | As expected | Passed | Browser | `tests/certificates/certificate-changes.test.ts` |
| OPS-004 | Vault: editing, deletion and ZIP download | Cancel an edit | A changed form | Cancel, then open the form again | Title `Abandoned` | The saved details are shown | As expected | Passed | Browser | – |
| OPS-005 | Vault: editing, deletion and ZIP download | Edit without a connection | A changed form | Save offline, then online | Offline mode | Typed text stays, and the second try works | As expected | Passed | Browser | – |
| OPS-006 | Vault: editing, deletion and ZIP download | A saved year outside the usual choices | An old academic year | Look at the choices | 1990 and 2027 | The saved year is still offered | As expected | Passed | Unit | `tests/ui/certificate-upload.test.ts` |
| OPS-007 | Vault: editing, deletion and ZIP download | Confirmation before deleting | A certificate | Choose Delete, then Cancel | One certificate | The dialog says what is deleted and kept, and Cancel changes nothing | As expected | Passed | Browser | – |
| OPS-008 | Vault: editing, deletion and ZIP download | Delete a certificate | In a collection, with other certificates | Confirm | One certificate | File, record and its memberships go. Everything else stays | As expected | Passed | Browser | `tests/certificates/certificate-changes.test.ts`, `tests/certificates/certificate-files.test.ts` |
| OPS-009 | Vault: editing, deletion and ZIP download | Career Profile records stay | A skill with source type "certificate" | Delete a certificate | One skill | The skill stays | It stayed | Passed | Integration | `tests/certificates/certificate-changes.test.ts`. Records do not yet link to a certificate, because the Career Profile is not built |
| OPS-010 | Vault: editing, deletion and ZIP download | Storage fails during deletion | Storage answers 500 or 403 | Delete, then try again | Failures while listing and deleting | The record and memberships stay, and the next try works | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts`, `tests/certificates/certificate-files.test.ts` |
| OPS-011 | Vault: editing, deletion and ZIP download | The database fails during deletion | The file is already gone | Delete | Failure at the last step | The record is deleted again, or the next try finishes | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts` (CH-15) |
| OPS-012 | Vault: editing, deletion and ZIP download | The file is already missing | A record without a file | Delete | Empty storage | The record can still be deleted | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts` |
| OPS-013 | Vault: editing, deletion and ZIP download | Two deletions at the same moment | A certificate | Send both together | One certificate | It is deleted once | One 200, one 404 | Passed | Integration | `tests/certificates/certificate-changes.test.ts` |
| OPS-014 | Vault: editing, deletion and ZIP download | Delete without a connection | The dialog is open | Confirm offline, then try again | Offline mode | The dialog stays and explains it, and the second try works | As expected | Passed | Browser | `tests/ui/certificate-vault.test.tsx` |
| OPS-015 | Vault: editing, deletion and ZIP download | Delete a collection | A certificate in two collections | Confirm | One collection | Certificates and other collections stay | As expected | Passed | Browser | `tests/certificates/certificate-changes.test.ts` |
| OPS-016 | Vault: editing, deletion and ZIP download | ZIP of all or selected certificates | Three certificates | Download all, then two | Two files named `scan.pdf` and one Malayalam name | Exactly these originals, with unique names | Names and SHA-256 values matched | Passed | Browser | `tests/certificates/certificate-changes.test.ts`. The first Chrome run failed and was corrected (CH-16). Also read with Python and the Windows ZIP tool |
| OPS-017 | Vault: editing, deletion and ZIP download | Names inside the ZIP | None | Create names | `../../evil.pdf`, `CON.pdf`, 100 equal names, 500 characters | Unique names that cannot leave the folder | As expected | Passed | Security | `tests/certificates/zip.test.ts` |
| OPS-018 | Vault: editing, deletion and ZIP download | ZIP limits | Many certificates | Ask for ZIPs around the limits | 100 and 101 files, 100 MB and more | Up to the limit it works. Above it, a clear message appears and no file is read | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts`, `tests/certificates/zip.test.ts`. The 100 MB case used saved sizes with small files |
| OPS-019 | Vault: editing, deletion and ZIP download | A file is missing or damaged | Three certificates | Hide or change one file, then download | Missing and changed file | No ZIP, and the message names the certificate | As expected | Passed | Browser | `tests/certificates/certificate-changes.test.ts` |
| OPS-020 | Vault: editing, deletion and ZIP download | Storage fails during a ZIP | Storage answers 403 or 500 | Download | One certificate | No ZIP, status 503 | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts` |
| OPS-021 | Vault: editing, deletion and ZIP download | A ZIP that arrives in part | A cut answer | Download | Fewer bytes than announced | Nothing is saved, and a message appears | As expected | Passed | Unit | `tests/ui/certificate-vault.test.tsx`, `tests/app/protected-routes.test.ts` (CH-16) |
| OPS-022 | Vault: editing, deletion and ZIP download | No usable selection | Logged in | Send wrong selections | Nothing, an empty list, a number | Status 400 | As expected | Passed | Integration | `tests/certificates/certificate-changes.test.ts` |
| OPS-023 | Vault: editing, deletion and ZIP download | Foreign certificates | Two users | Edit, delete and download the other user's | Foreign and unknown IDs, also mixed with own ones | Status 404. One foreign ID stops the whole ZIP | As expected | Passed | Security | `tests/certificates/certificate-changes.test.ts`, `tests/app/protected-routes.test.ts` |
| OPS-024 | Vault: editing, deletion and ZIP download | No session or another website | None | Send every change | No session, foreign origin | Status 401 or 403, and nothing changes | As expected | Passed | Security | `tests/certificates/certificate-changes.test.ts`, `tests/app/protected-routes.test.ts` |
| OPS-025 | Vault: editing, deletion and ZIP download | A ZIP close to 100 MB from real B2 | About 25 files of 4 MB | Download all | About 100 MB | It arrives complete within the hosting service's time and memory limits | Not carried out | Not Run | Integration | Check after choosing the hosting service |

## 18. Backblaze B2 storage integration

Automated tests use a small storage server on the test computer. It checks signatures and keeps old versions like B2. Cases marked "Real B2" used the actual bucket with made-up files, which were removed afterwards.

| Test Case ID | Module | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Actual Result | Status | Test Type | Remarks |
|---|---|---|---|---|---|---|---|---|---|---|
| STO-001 | Backblaze B2 storage integration | Upload and signed download | B2 settings in `.env.local` | Store a file, then download it with a signed link | 1 KB made-up file | The same bytes and the original name | Identical | Passed | Integration | Real B2, called directly. `tests/certificates/storage.test.ts` |
| STO-002 | Backblaze B2 storage integration | A damaged upload | None | Send contents that do not match their fingerprint | Changed bytes | Refused | Refused (403) | Passed | Integration | Real B2. `tests/certificates/storage.test.ts` |
| STO-003 | Backblaze B2 storage integration | Links without permission | A stored file | Use no signature, a changed and an expired link | Four links | All are refused | Refused (401 and 403) | Passed | Security | Real B2. `tests/certificates/storage.test.ts` |
| STO-004 | Backblaze B2 storage integration | Link lifetime | A stored file | Use the link just before and after 5 minutes | 300 seconds | It works, then stops | As expected | Passed | Security | `tests/certificates/storage.test.ts`. Boundary case |
| STO-005 | Backblaze B2 storage integration | A simple delete only hides the file | B2 keeps versions | Delete without a version ID | One file | Understood and handled | The first live test found the hidden file still stored. `remove()` was changed | Passed | Integration | Real B2 (CH-12) |
| STO-006 | Backblaze B2 storage integration | Permanent deletion | A file and a "hidden" marker | Delete the certificate in the app, then list all versions | One file, one marker | Nothing is left | 0 files and 0 markers | Passed | Integration | Real B2, through the application. `tests/certificates/storage.test.ts` |
| STO-007 | Backblaze B2 storage integration | Many versions and similar names | Several versions | Remove one file | More versions than fit on one list page | All its versions go, and no other file | As expected | Passed | Integration | `tests/certificates/storage.test.ts` |
| STO-008 | Backblaze B2 storage integration | Deletion never claims too much | Storage leaves something behind | Remove a file | A false success | An error instead of a success | As expected | Passed | Integration | `tests/certificates/storage.test.ts` |
| STO-009 | Backblaze B2 storage integration | Repeated deletion | A file | Remove it twice at once | One file | Both finish without an error | As expected | Passed | Integration | `tests/certificates/storage.test.ts` |
| STO-010 | Backblaze B2 storage integration | Unusual file names | A stored file | Create links | Spaces, `+`, quotes, Malayalam, line breaks | The name is kept, and no header can be added | As expected | Passed | Security | `tests/certificates/storage.test.ts` |
| STO-011 | Backblaze B2 storage integration | Errors reveal nothing | Storage fails | Read the error | Secret key, file key, address | None is in the error | None was found | Passed | Security | `tests/certificates/storage.test.ts` |
| STO-012 | Backblaze B2 storage integration | Wrong settings | None | Leave out each setting | Five settings | The error names the setting, never its value | As expected | Passed | Unit | `tests/certificates/storage.test.ts` |
| STO-013 | Backblaze B2 storage integration | Leftover test files | After the browser runs | List the files of every made-up user | All recorded test users | Nothing is left | 0 files after the cleanup | Passed | Integration | Real B2 |

## 19. Known limitations

- **Chrome scripts:** they are not stored in the repository, so nobody can repeat them with one command.
- **One browser:** only Chrome on Windows was used.
- **Download links contain the storage key.** The key opens nothing without the signature, and the link stops after 5 minutes.
- **A leftover file is possible** if the server stops during an upload, or if the cleanup fails twice.
- **A narrow gap during deletion:** if B2 deletes the file but then reports an error, the record stays although its file is gone. Deleting again finishes the work.
- **Deleting an account** removes its database rows. Removing the stored files is not built, because account deletion is not built.
- **Browser security headers are not set,** for example against showing CareerVault inside another website. The session cookie is not sent in that situation, but headers should be added before deployment.
- **No limits on certificates:** requests for uploads and ZIP files are not limited in number, and a user has no storage quota. The SRS does not mention either.
- **SRS:** OD-05 is still listed as open, although the certificate limits (4 MB) and ZIP limits (100 files, 100 MB) are decided.

## 20. Remaining testing work

1. Send real emails through Resend (MAIL-008).
2. Use Firefox, Edge, a real phone, a screen reader and a password manager (AUTH-030, UI-013).
3. Consider storing the Chrome scripts in the repository. This needs a new development dependency, so it is the developer's decision.
4. After deployment, check visitor IP addresses, the 4 MB upload and a large ZIP (RATE-011, OPS-025).
5. Apply and check the migrations on the production database (DB-006).
6. Add test cases with every new feature: Google sign-in, Career Profile, Resume Studio, Job Description Analyzer and Application Tracker.

## 21. Keeping this document up to date

- Add new cases at the end of a module. Do not reuse or renumber IDs.
- After a run, update the status, the actual results and Sections 1 and 2.
- Mark a case Passed only if it was really carried out.
