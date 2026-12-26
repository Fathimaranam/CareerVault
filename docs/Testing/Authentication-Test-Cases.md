# Authentication Test Cases

| Field | Details |
|---|---|
| Feature | Registration, login, password recovery, route protection, sessions and logout |
| Requirements | [SRS v1.6](../SRS/CareerVault_SRS_v1.6.md): FR-02, FR-33 to FR-37, FR-41 to FR-46, NFR-01, NFR-10 |
| Related document | [User Flow 01 – Registration and Authentication](../System-Design/User-Flows/01-Registration-and-Authentication.md) |
| Last run | 26 December 2026, by Claude Code. The automated and browser cases were repeated after the Certificate Vault was built |
| Version tested | Branch `feat/authentication`, uncommitted changes on top of commit `eb251b2` |
| Not covered | Google sign-in (FR-38 to FR-40), which is not built yet |

## Summary

| Type | Cases | Pass | Fail | Not Run |
|---|---|---|---|---|
| Automated and Browser | 58 | 58 | 0 | 0 |
| Manual | 6 | 0 | 0 | 6 |
| **Total** | **64** | **58** | **0** | **6** |

No defects were open at the end of the run. The manual cases still have to be carried out.

## How to read this document

**Type** shows how a case is tested:

| Type | Meaning | How to repeat it |
|---|---|---|
| Automated | A test stored in this repository. [Section 12](#12-automated-tests-behind-each-case) names it. | `npm test` and `npm run test:app` |
| Browser | A script that clicked through the production build in Chrome. The scripts are **not** in the repository. | Follow the steps by hand |
| Manual | A person follows the steps. | Follow the steps and record the result |

**Status** is Pass, Fail or Not Run. A case is marked Pass only if it was really carried out.

**Test environment:** Windows 11, Node.js 24.19, Chrome 159 without a visible window, and temporary PostgreSQL databases. Neon was never used. In browser runs, emails were caught instead of sent. Unless a case says otherwise, "the user" has a verified account, and "a private page" is any of `/dashboard`, `/career-vault`, `/resume-studio`, `/job-description-analyzer`, `/application-tracker` and `/profile`.

## 1. Registration and email verification

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-REG-001 | Register with valid details | Registration | Automated, Browser | The email has no account | 1. Open `/register`. 2. Enter a name, email and password. 3. Submit. | An unverified account is created, a link is emailed, and no session starts. | "Check your email" appeared, one email was produced, the account was unverified and there was no session. | Pass |
| AUTH-REG-002 | Submit missing or wrong details | Registration form | Automated, Browser | None | 1. Submit the empty form. 2. Submit the email `ana@home` and the password `short`. | Each wrong field says what to fix, and the cursor moves to the first one. | All messages appeared. The cursor moved to Name, then to Email. | Pass |
| AUTH-REG-003 | Password length limits | Registration | Automated | None | Register with passwords of 7, 8, 128 and 129 characters. | Only 8 to 128 characters are accepted. | 7 and 129 were refused, 8 and 128 accepted. | Pass |
| AUTH-REG-004 | Register an email that already has an account | Registration | Automated, Browser | The email is registered | Register again, using different capital letters. | No second account. The page says that the account exists and offers login or password reset. | The message and both links appeared. The typed name was kept. | Pass |
| AUTH-REG-005 | Verify with a valid link | Email verification | Automated, Browser | An unverified account | Open the emailed link. | The email is verified. The user still has to log in. | "Your email is verified" appeared, and no session was started. | Pass |
| AUTH-REG-006 | Open an expired or broken link | Email verification | Automated, Browser | An unverified account | 1. Open a link after 24 hours. 2. Open a link with a changed token. | The page explains the problem and offers a new link. The email stays unverified. | Both links were refused, each with its own message and a form for a new link. | Pass |
| AUTH-REG-007 | Ask for a new verification link | Email verification | Automated, Browser | An unverified account | 1. Choose "Send a new link". 2. Repeat with an unknown email. | The same answer for both. Only the unverified account gets an email. | The answers were the same. Nothing was sent to the unknown email. | Pass |
| AUTH-REG-008 | The verification email cannot be sent | Email verification | Automated, Browser | The email service fails | Register a new account. | The account is kept, and the page explains the problem and offers another try. | "Your account is created" appeared with an explanation and a "Send a new link" button. | Pass |

## 2. Login and invalid credentials

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-LGN-001 | Log in with correct details | Login | Automated, Browser | None | 1. Open `/login`. 2. Enter the correct details. 3. Submit. | A session starts and the dashboard opens. | The dashboard opened and a session cookie was set. | Pass |
| AUTH-LGN-002 | Wrong password and unknown email | Login | Automated, Browser | None | 1. Log in with a wrong password. 2. Log in with an unknown email. | No session. The message is the same for both. | The same message appeared both times: "The email address or password is incorrect." | Pass |
| AUTH-LGN-003 | Log in before verifying the email | Login | Automated, Browser | An unverified account | Log in with the correct password. | No session. The user is asked to verify the email first. | "Verify your email first" appeared with a button for a new link. No session cookie was set. | Pass |
| AUTH-LGN-004 | Submit the empty form | Login form | Browser | None | Submit without typing anything. | Both fields say what is missing. | Both messages appeared. | Pass |
| AUTH-LGN-005 | Too many login attempts | Attempt limits | Automated, Browser | None | Enter a wrong password 6 times within a minute. | The sixth attempt is refused with a request to wait. It works again after a minute. | The sixth attempt showed "Too many attempts". The automated test logged in after the minute. | Pass |

## 3. Forgot password and password reset

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-PWD-001 | Ask for a reset link | Forgot password | Automated, Browser | None | 1. Ask for a link with a registered email. 2. Repeat with an unknown email. | The same answer for both. Only the real account gets an email. | The answers were the same, and one email was produced. | Pass |
| AUTH-PWD-002 | Choose a new password | Password reset | Automated, Browser | A valid reset link | 1. Open the link. 2. Save a new password. 3. Log in with the old password, then the new one. | The user is sent to `/login`. Only the new password works. | Login showed "Your password has been changed". The old password was refused and the new one worked. | Pass |
| AUTH-PWD-003 | Use a reset link twice | Password reset | Automated, Browser | An already used link | 1. Open the link again. 2. Send two resets with one link at the same moment. | A link changes the password only once. | "This link no longer works" appeared. Only one of the two simultaneous resets succeeded. | Pass |
| AUTH-PWD-004 | Use an expired reset link | Password reset | Automated | A link older than 1 hour | Open the link and try to reset. | The password does not change. | The link was refused. | Pass |
| AUTH-PWD-005 | The link becomes invalid while the form is open | Password reset | Browser | The reset form is open with an unusable token | Save a new password. | The page explains the problem and offers a new link. | "This link no longer works" replaced the form, with a "Get a new link" button. | Pass |
| AUTH-PWD-006 | A reset ends all sessions | Password reset | Automated | Active sessions | Reset the password. | Every session of the account ends. | No sessions were left. | Pass |
| AUTH-PWD-007 | A reset does not verify the email | Password reset | Automated | An unverified account | Reset the password, then log in. | Login still asks for email verification. | Login was refused until verification. | Pass |

## 4. Protected workspace routes

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-RT-001 | Open private pages without logging in | Route protection | Automated, Browser | Logged out | Open each of the six private pages by its address. | Each one leads to `/login` and sends no page content. | All six answered with a redirect (status 307) to `/login`. | Pass |
| AUTH-RT-002 | Open an address below a private page | Route protection | Automated | Logged out | Open, for example, `/profile/anything?id=1`. Repeat for all six. | Each one leads to `/login`. | All six redirected to `/login`. | Pass |
| AUTH-RT-003 | Open private pages after logging in | Route protection | Automated, Browser | Logged in | 1. Open all six pages by address. 2. Open all six from the menu. | Every page opens. Browsers are told not to store it. | All six opened both ways, with `no-store` in the answer. | Pass |
| AUTH-RT-004 | Use a made-up or changed cookie | Route protection | Automated | A cookie with a wrong signature | Request all six pages with that cookie. | No page content is sent, and the visitor goes to `/login`. | All six were refused, both as pages and as the data loaded by menu links. | Pass |
| AUTH-RT-005 | A new page cannot be left unprotected | Route protection | Automated | None | Compare the protected routes with the navigation, and search every workspace page for the session check. | Every section and page is covered. | All six sections and pages were covered. | Pass |

## 5. Authenticated-user redirects

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-RED-001 | Open login or registration while logged in | Login and registration pages | Automated, Browser | Logged in | Open `/login`, then `/register`. | Both lead to `/dashboard` without showing the form. | Both opened the dashboard. The form was not sent. | Pass |
| AUTH-RED-002 | Open login with an old cookie | Login and registration pages | Automated, Browser | The browser has a cookie without a valid session | Open `/login`, then `/register`. | The form appears. The browser is not sent back and forth. | The forms appeared, with no redirect loop. | Pass |
| AUTH-RED-003 | Open the site's main address | Routing | Browser | Logged out | Open `/`. | The visitor arrives at `/login`. | The login page opened. | Pass |
| AUTH-RED-004 | Public login pages stay available | Password reset, email verification, login API | Automated | Once logged out, once logged in | Open `/forgot-password`, `/reset-password` and `/verify-email`, and call the login API. | Route protection does not affect them. | All opened normally in both situations. | Pass |

## 6. Session validity, expiry and revocation

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-SES-001 | Session length | Sessions | Automated | Logged in | Use the session on day 6 and day 12, then wait 7 days. | Use extends the session. It ends after 7 days without use. | It was active on both days and ended after 7 unused days. | Pass |
| AUTH-SES-002 | Session and cookie are extended together | Sessions | Automated | A session with 2 days left | 1. Open a page. 2. Let the browser check the session. | Only step 2 extends the session, and it renews the cookie too. | The page changed nothing. The check extended both to 7 days. | Pass |
| AUTH-SES-003 | Use an expired session | Sessions | Automated, Browser | The session's end time has passed | Open the private pages. | No page content is sent, and the user goes to `/login`. | All six pages were refused. In the browser, `/resume-studio` led to `/login` and stayed there. | Pass |
| AUTH-SES-004 | Use a revoked session | Sessions | Automated, Browser | The session is deleted while the workspace is open | 1. Choose another section. 2. Press Back. | Step 1 leads to `/login`, and Back shows no private page. | Both steps ended on `/login`. | Pass |

## 7. Logout

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-LOG-001 | Log out | Logout | Automated, Browser | Logged in | Choose "Log out" in the navigation. | The session is deleted, the cookie is removed, and `/login` opens and confirms the logout. | All of this happened. The page showed "You are logged out." | Pass |
| AUTH-LOG-002 | Log out on one device only | Logout | Automated | The user is logged in on two devices, and another user is logged in | Log out on the first device. | Only that session ends. | The other two sessions kept working. | Pass |
| AUTH-LOG-003 | Log out with several tabs open | Logout | Browser | Two tabs with private pages | Log out in the first tab. | Both tabs show the login page. | The second tab went to `/login` by itself, with the same message. | Pass |
| AUTH-LOG-004 | Logout fails | Logout | Browser | Logged in, connection lost | Choose "Log out". | The page says that it did not work and never claims success. | An error message appeared, and the session cookie was kept. | Pass |
| AUTH-LOG-005 | Log out on a phone with the keyboard | Logout, mobile menu | Browser | Logged in, 360 px wide window | 1. Open the menu. 2. Focus "Log out". 3. Press Enter. | The user is logged out. | The login page opened. | Pass |

## 8. Direct URL access after logout

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-URL-001 | Open private addresses after logout | Route protection | Browser | Just logged out | Open each of the six private pages by its address. | Each one leads to `/login`. | All six opened the login page. | Pass |
| AUTH-URL-002 | Press Back after logout | Route protection | Browser | Just logged out after visiting several pages | Press Back three times. | No private page appears. | No private content appeared. | Pass |
| AUTH-URL-003 | Reuse a copied cookie after logout | Sessions | Automated | A copy of the cookie from before the logout | Request all six pages with the copy. | Every request is refused. | All six were refused. | Pass |
| AUTH-URL-004 | A page restored from the browser's memory | Route protection | Browser | The session has ended | Restore a page from memory. The script imitated the browser's signal for this. | The page asks the server again and leads to `/login`. | The login page opened. AUTH-MAN-003 checks this in real browsers. | Pass |

## 9. Security and access control

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-SEC-001 | Session token hidden from scripts | Sessions | Automated, Browser | Logged in | Search the server's answers, page, script-readable cookies and browser storage for the token. | The token is only in a cookie that scripts cannot read. | It was found nowhere else. The cookie was marked `HttpOnly`. | Pass |
| AUTH-SEC-002 | Another website tries to log the user out | Logout | Automated | Logged in | Send a logout request that comes from another website. | The request is refused. | It was refused (status 403), and the session stayed active. | Pass |
| AUTH-SEC-003 | A reset link cannot lead to another website | Password reset | Automated | None | Ask for a reset link that returns to another website. | The request is refused. | It was refused. | Pass |
| AUTH-SEC-004 | Passwords, tokens and emails are not stored readably | Database | Automated | None | Look at the stored password, reset token and attempt counters. | None of them can be read or used directly. | The password and reset token were not stored as typed or sent, and the counters held no readable email. | Pass |
| AUTH-SEC-005 | Attempt limits cannot be avoided | Attempt limits | Automated | None | Send too many requests with changing emails, changing IP addresses, and all at once. | The limits still apply. | Each way was stopped at its limit. | Pass |
| AUTH-SEC-006 | Private details stay out of addresses and logs | Forms and server log | Automated, Browser | None | Check the address after registration and password reset, and the server log after all login flows. | No email or password in either. A used reset token leaves the address bar. | None were found, and the token was gone after the reset. | Pass |
| AUTH-SEC-007 | Unused login functions are closed | Authentication API | Automated | None | Call three functions that CareerVault does not use: linking accounts, changing the email and changing the user. | They are not available. | All three were closed (status 404). | Pass |
| AUTH-SEC-008 | An address cannot choose where login leads | Redirects | Automated | None | Open `/dashboard` logged out and `/login` logged in, adding another website as `next`, `returnTo`, `redirect`, `callbackURL` or `url`. | The addition is ignored. | Visitors always went to `/login`, and logged-in users to `/dashboard`. | Pass |
| AUTH-SEC-009 | An address cannot put text on the login page | Login page | Automated | None | Open `/login` with an unknown `status` containing HTML. | Only known messages are shown. | The text did not appear as HTML. The logout message appeared only for its own status. | Pass |

Access to another user's certificates and collections is tested in the [testing documentation](CareerVault_Testing_Documentation.md) (cases VLT-009, COL-007 and OPS-023). Add such cases with each new feature that stores private data.

## 10. Error handling and edge cases

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-ERR-001 | No connection while logging in | Login form | Automated, Browser | Connection lost | Submit the login form. | A clear message. The typed email is kept. | "We could not reach CareerVault" appeared, and the email was kept. | Pass |
| AUTH-ERR-002 | Submit a form several times | Registration form | Browser | A slow connection | Submit, then submit again with the mouse and the keyboard. | Only one request is sent, and the button shows progress. | One request was sent. The button showed "Creating your account…". | Pass |
| AUTH-ERR-003 | Two registrations at the same moment | Registration | Automated | The email has no account | Send two registrations for one email together. | One account is created. | One account was created. | Pass |
| AUTH-ERR-004 | The session cannot be checked | Workspace pages | Browser | Logged in, session table unavailable | 1. Open a private page. 2. Make the table available. 3. Choose "Try again". | An error page without private content. Trying again works. | "This page did not open" appeared. "Try again" opened the page. | Pass |
| AUTH-ERR-005 | Unusual request data | Authentication API | Automated | None | Send requests with wrong or missing data types. | They are refused without a crash. | All were refused. | Pass |
| AUTH-ERR-006 | Layout on different screens | Login and workspace pages | Browser | None | Open the login pages at 320 to 1440 px and the workspace pages at 360 to 1440 px. | Nothing is cut off sideways. | No page was wider than the screen. | Pass |
| AUTH-ERR-007 | Accessible forms | Form components | Automated, Browser | None | Check labels, error messages, tab order and the visible focus outline. | Each input has a label and is connected to its error. The login page can be used with the keyboard. | All checks passed. Tab order was checked on the login page only. AUTH-MAN-005 adds a real screen reader. | Pass |

## 11. Manual test cases

These need a person, a real device or a real service. Replace "Not yet tested" with what you see, and update the status and the summary.

| ID | Title | Feature/Module | Type | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|---|---|
| AUTH-MAN-001 | Complete walkthrough for a demonstration | All | Manual | `npm run dev` is running with `.env.local` filled in | 1. Register. 2. Open the link printed in the terminal. 3. Log in. 4. Visit all six sections. 5. Log out. 6. Press Back. | Every step works, and Back shows nothing private. | Not yet tested | Not Run |
| AUTH-MAN-002 | Receive real emails | Email delivery | Manual | `RESEND_API_KEY` and `EMAIL_FROM` are set | 1. Register with a real address. 2. Reset the password. | Both emails arrive, and their links work. | Not yet tested | Not Run |
| AUTH-MAN-003 | Back button after logout in other browsers | Logout | Manual | Firefox, Edge and, if available, Safari | Visit three sections, log out, then press Back several times. | No private page stays visible. | Not yet tested | Not Run |
| AUTH-MAN-004 | Use a real phone | All pages | Manual | A phone that can open a deployed version | Register, log in, open the menu and log out. | Everything is readable and easy to tap. | Not yet tested | Not Run |
| AUTH-MAN-005 | Use a screen reader | Login pages and menu | Manual | NVDA or Windows Narrator is running | Submit the empty login form, log in, then log out. | Labels, errors and progress are read aloud. | Not yet tested | Not Run |
| AUTH-MAN-006 | Use a password manager | Login and registration | Manual | A browser that saves passwords | Register, save the password, then log in with it. | The password is offered for saving and filled in correctly. | Not yet tested | Not Run |

## 12. Automated tests behind each case

`npm test` passed 60 of 60 tests and `npm run test:app` passed 12 of 12. The two browser runs passed 76 of 76 and 75 of 75 individual checks. One case can combine several tests or checks, and some tests cover internal details that have no case here.

| Cases | File | Test names |
|---|---|---|
| AUTH-REG-001 | `tests/auth/auth.test.ts` | registration creates an unverified account, without a session |
| AUTH-REG-002 | `tests/auth/auth.test.ts` | registration needs a name |
| AUTH-REG-002 | `tests/ui/auth-forms.test.ts` | form checks name what to fix |
| AUTH-REG-003 | `tests/auth/auth.test.ts` | passwords must have 8 to 128 characters |
| AUTH-REG-004 | `tests/auth/auth.test.ts` | a registered email gets a clear message, whatever its capital letters |
| AUTH-REG-005, AUTH-LGN-001, AUTH-LGN-003 | `tests/auth/auth.test.ts` | login works only after verification, which does not log in |
| AUTH-REG-006 | `tests/auth/auth.test.ts` | a verification link works until 24 hours have passed |
| AUTH-REG-006, AUTH-PWD-004 | `tests/auth/auth.test.ts` | the pages understand where an opened link leads |
| AUTH-REG-007 | `tests/auth/auth.test.ts` | resending answers the same for unknown and verified emails |
| AUTH-REG-008 | `tests/auth/auth.test.ts` | a failed verification email is reported and can be sent again |
| AUTH-LGN-002 | `tests/auth/auth.test.ts` | a failed login does not say what was wrong |
| AUTH-LGN-005 | `tests/auth/auth.test.ts` | login is limited to 5 a minute per email and IP address |
| AUTH-PWD-001 | `tests/auth/auth.test.ts` | forgot password answers the same for every kind of account |
| AUTH-PWD-001 | `tests/auth/auth.test.ts` | only an account with a password receives a reset email |
| AUTH-PWD-002, AUTH-PWD-003, AUTH-PWD-006 | `tests/auth/auth.test.ts` | a reset changes the password once and ends all sessions |
| AUTH-PWD-003 | `tests/auth/auth.test.ts` | one reset link used twice at the same moment works once |
| AUTH-PWD-004 | `tests/auth/auth.test.ts` | a reset link stops working after 1 hour |
| AUTH-PWD-007 | `tests/auth/auth.test.ts` | resetting a password does not verify the email |
| AUTH-RT-001, AUTH-RT-002 | `tests/app/protected-routes.test.ts` | without a session, every section leads to the login page |
| AUTH-RT-003 | `tests/app/protected-routes.test.ts` | with a session, every section opens and is not stored |
| AUTH-RT-004 | `tests/app/protected-routes.test.ts` | a made-up or changed cookie is refused |
| AUTH-RT-005 | `tests/auth/route-protection.test.ts` | the quick check covers every section |
| AUTH-RT-005 | `tests/auth/route-protection.test.ts` | every workspace page checks the session itself |
| AUTH-RED-001, AUTH-RED-002 | `tests/app/protected-routes.test.ts` | login and registration send only logged-in users to the dashboard |
| AUTH-RED-004 | `tests/app/protected-routes.test.ts` | the other login pages and the login API work with and without a session |
| AUTH-SES-001 | `tests/auth/auth.test.ts` | a session lasts 7 days and is extended while it is used |
| AUTH-SES-002 | `tests/app/protected-routes.test.ts` | a session and its cookie are extended together |
| AUTH-SES-003 | `tests/app/protected-routes.test.ts` | an expired session is refused |
| AUTH-SES-004 | `tests/app/protected-routes.test.ts` | a revoked session is refused |
| AUTH-LOG-001 | `tests/auth/auth.test.ts` | logout ends the session on the server |
| AUTH-LOG-001, AUTH-LOG-002, AUTH-URL-003 | `tests/app/protected-routes.test.ts` | logout ends this session, and only this one |
| AUTH-SEC-001 | `tests/auth/auth.test.ts` | the session token is only in the cookie, never in an answer |
| AUTH-SEC-002 | `tests/app/protected-routes.test.ts` | another website cannot log a user out |
| AUTH-SEC-003 | `tests/auth/auth.test.ts` | links cannot lead to another website |
| AUTH-SEC-004 | `tests/auth/auth.test.ts` | registration creates an unverified account, without a session |
| AUTH-SEC-004 | `tests/auth/auth.test.ts` | the database never holds a usable reset token |
| AUTH-SEC-004 | `tests/auth/auth.test.ts` | the limit table never holds a readable email |
| AUTH-SEC-005 | `tests/auth/auth.test.ts` | each email is limited, whichever IP address is used |
| AUTH-SEC-005 | `tests/auth/auth.test.ts` | each IP address is limited, whichever email is used |
| AUTH-SEC-005 | `tests/auth/rate-limit.test.ts` | attempts at the same moment cannot pass the limit together |
| AUTH-SEC-006 | `tests/ui/form-components.test.tsx` | a form never puts its values in the address |
| AUTH-SEC-007 | `tests/auth/auth.test.ts` | accounts are never linked, and unused endpoints are closed |
| AUTH-SEC-008 | `tests/app/protected-routes.test.ts` | an address cannot choose where login or logout leads |
| AUTH-SEC-009 | `tests/app/protected-routes.test.ts` | the login page shows known messages only |
| AUTH-ERR-001 | `tests/ui/auth-forms.test.ts` | requests report every outcome without throwing |
| AUTH-ERR-003 | `tests/auth/auth.test.ts` | registering twice at the same moment creates one account |
| AUTH-ERR-005 | `tests/auth/auth.test.ts` | unusual request bodies are refused without a crash |
| AUTH-ERR-007 | `tests/ui/form-components.test.tsx` | a field connects its label, hint and error to the input |

## Keeping this document up to date

- Add a case with the next free number when a feature changes. Do not reuse or renumber IDs.
- After a run, update the actual results, the status, the summary and the "Last run" date.
- Mark a case Fail if any part of the expected result is missing, and describe what happened.
