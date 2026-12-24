# CareerVault – Software Requirements Specification

**Version 1.6 | Current requirements baseline for MVP planning**

| Document field | Details |
|---|---|
| Document title | CareerVault – Software Requirements Specification |
| Version | 1.6 |
| Status | Current baseline for initial development |
| Supersedes | Version 1.5, kept unchanged as [CareerVault_SRS_v1.5.md](CareerVault_SRS_v1.5.md) |
| Earlier baselines | [Version 1.4](CareerVault_SRS_v1.4.md), [Version 1.3](CareerVault_SRS_v1.3.md), [Version 1.2](CareerVault_SRS_v1.2.md), [Version 1.1](CareerVault_SRS_v1.1.md) and [Version 1.0](CareerVault_Finalized_SRS_v1.0.pdf), kept unchanged |
| Product type | AI-assisted career management and resume platform |
| Primary audience | College students, recent graduates and entry-level job seekers |
| Platform | Responsive web application |

## Purpose of this document

This SRS defines the intended scope, users, functional behaviour, quality requirements, constraints and acceptance criteria for CareerVault. It is the baseline reference for design, implementation, testing and future changes.

## Product direction

Build a useful product for individual students and job seekers first, while keeping the design extensible for possible future use by colleges and placement cells.

## Document contents

| Section | Title |
|---|---|
| 1 | Introduction and Problem Definition |
| 2 | Overall Description |
| 3 | Specific Functional Requirements |
| 4 | External Interface Requirements |
| 5 | Non-Functional Requirements |
| 6 | Data Requirements and High-Level Model |
| 7 | Constraints, Assumptions and Dependencies |
| 8 | MVP Scope and Future Enhancements |
| 9 | Acceptance Criteria |
| 10 | Glossary |
| Appendix A | Revision History |
| Appendix B | Open Decisions |

Note: This document is a product requirements baseline. Detailed UI designs, database schema, API contracts and deployment architecture will be documented separately during the design phase.

---

## 1. Introduction and Problem Definition

### 1.1 Project Overview

CareerVault is an AI-assisted career management and resume optimization platform. It helps students and early-career job seekers organize professional information, store certificates and achievements, and prepare resumes for specific opportunities. Users can tailor an existing resume or create a new one from information saved in their Career Vault.

### 1.2 Problem Statement

Students and early-career job seekers often need to adapt their resumes for different internships and jobs. Their certificates and career details may be scattered across folders, devices and online services. Finding relevant evidence, identifying job requirements, updating resume content and maintaining multiple versions can be repetitive and time-consuming.

- Maintaining different resume versions for different roles.
- Identifying relevant skills, projects and experiences from a job description.
- Finding and organizing certificates stored in different locations.
- Extracting certificate details and manually entering them into a resume.
- Keeping resume content consistent, readable and suitable for ATS parsing.
- Updating professional information across future resume versions.

CareerVault addresses these problems through centralized career information management and AI-assisted resume analysis, tailoring and generation.

### 1.3 Project Objectives

- Provide a central repository for certificates and professional achievements.
- Extract information from uploaded certificates when the user requests it, and let users verify or correct it.
- Maintain a structured career profile covering education, skills, projects and experience.
- Allow users to upload an existing resume and tailor its content to a job description.
- Let users save details they select and confirm from an uploaded resume to their Career Profile.
- Allow users with no existing resume to generate one from their saved career information.
- Analyze job descriptions and identify relevant skills and qualifications.
- Support AI-assisted content regeneration and manual review/editing.
- Export resumes in PDF and LaTeX source-code formats in the MVP, with DOCX export planned for a later release.
- Maintain multiple resume versions and track job or internship applications.

### 1.4 Target Users

| User group | Description |
|---|---|
| Primary: students | College students preparing for internships, placements and other opportunities. |
| Primary: graduates | Recent graduates and entry-level job seekers managing applications. |
| Future: administrators | Platform-level administration and support, if required. |
| Future: institutions | Colleges and placement cells supporting student career activities. |

---

## 2. Overall Description

### 2.1 Product Perspective

CareerVault will be a responsive, cloud-based, multi-user web application. Each user will have a private account and independent career workspace. The product will contain the following major modules:

| Module | Main responsibility |
|---|---|
| Authentication and profile | Account registration, email verification, login with email/password or Google, password reset, account settings and personal profile. |
| Career Vault | Store certificates, skills, education, projects, experience and achievements. Organize and download stored certificates. |
| Job Description Analyzer | Extract role requirements and compare them with saved career information. |
| Resume Studio | Import an existing resume, create a new resume, tailor content and manage versions. |
| Resume export | Produce PDF and LaTeX source code from structured resume content. DOCX is planned for a later release. |
| Application Tracker | Record applications, target roles, dates, status and the resume version used. |
| Dashboard | Show a summary of career information, recent activity and application progress. |

### 2.2 User Classes

| User class | Capabilities |
|---|---|
| Registered student/job seeker | Manage own profile, certificates, career records, resumes and applications. |
| Platform administrator (future) | Manage platform operations, support and reported content, subject to defined permissions. |
| Institutional user (future) | Potentially manage placement-related activities for an institution. |

### 2.3 Operating Environment

- Modern web browsers such as Chrome, Edge and Firefox.
- Desktop, tablet and mobile screen sizes through a responsive interface.
- Cloud-hosted application services, database and file storage.
- Internet access is required for core hosted features and external AI services.

### 2.4 Product Constraints

- AI-extracted and AI-generated information must be reviewable by the user.
- AI extraction from a certificate must run only when the user explicitly requests it.
- Information extracted from a certificate or resume must never enter the verified Career Profile without user confirmation.
- The text of an uploaded resume must not be sent to an external AI service to organize it into sections without the user's explicit consent.
- The system must not invent qualifications, skills, dates, employers or achievements.
- A match with a job requirement must be supported by a career record. A match percentage is an estimate and must not be presented as a guarantee.
- Job descriptions and career records must not be sent to an external AI service for job analysis without the user's explicit consent.
- Private uploaded files and career records must be isolated between user accounts.
- Resume output must remain readable and must not rely on graphics or formatting that prevent text extraction.
- ATS compatibility can be improved, but a particular ATS score, interview or job selection cannot be guaranteed.
- LaTeX source must be generated from controlled templates and validated where practical.

### 2.5 High-Level User Workflows

| Workflow | Steps |
|---|---|
| New user (email/password) | Register → verify email → log in → open dashboard → complete Career Profile when ready → add career information. |
| New user (Google) | Sign in with Google → open dashboard → complete Career Profile when ready → add career information. |
| Forgotten password | Request a reset link → open the link → set a new password → log in. |
| Manage career records | Add or edit a record → fix any validation errors → if a similar record exists, choose what to do → save. Deleting a record requires confirmation. |
| Certificate upload | Upload file → enter title and category (other details optional) → continue or cancel if warned of an exact duplicate → save record and original file. No AI extraction runs. |
| Certificate extraction (optional) | Open a saved certificate → request AI extraction → review, correct and select details → choose the record type → confirm → add confirmed details to the career profile and, where the user agrees, update the certificate's own details. |
| Organize with collections | Create a collection → add certificates, each of which may also be in other collections → rename the collection, remove certificates or delete the collection at any time without deleting the certificates. |
| Certificate retrieval | Search, filter by category, academic year, semester or collection, or open a collection → view → download one file, or select several and download a ZIP. |
| Certificate deletion | Select delete → read what will be removed and kept → confirm → certificate, original file and collection links are removed. Details already confirmed in the Career Profile stay. |
| Upload and confirm a resume | Upload file → check the title (target role optional) → continue or cancel if warned of an exact duplicate → text is extracted automatically → agree to external AI for organizing sections, or organize them by hand → review and correct → confirm. |
| Tailor existing resume | Open a confirmed resume → add job description → analyze → edit/regenerate → export. |
| Edit a confirmed resume | Change its content → it becomes an unconfirmed draft → review and confirm again before the next tailoring. |
| Read a resume again | Select read again → compare the new result with the current content section by section → choose which sections to replace, or leave and continue later → confirm again if anything changed. |
| Resume deletion | Select delete → read what will be removed and kept → confirm → the resume, its original file, raw text, corrections and drafts are removed. Saved resume versions, linked applications and confirmed Career Profile records stay. |
| Withdraw AI consent | Open a resume → withdraw consent → external AI is no longer used for that resume. Results already generated stay. |
| Save resume details to profile (optional) | Open the details extracted from an uploaded resume, whether or not the resume is confirmed → review and correct them → select details to keep → confirm → save only those details to the Career Profile. The rest stay unverified with the resume. |
| Create new resume | Select saved career information → add job description or target role → generate → edit → export. |
| Analyze a job description | Enter text → agree to external AI, or continue with keywords only → review matches, supporting records, percentage and missing requirements → optionally save. |
| Reopen a job description | Open → see the previous results and their date → optionally re-analyze → a successful full analysis replaces the old results. Keyword-only results replace only older keyword-only results. |
| Delete a job description | Select delete → read what will be removed and kept → confirm → the text, details and results are removed. Linked applications and resume versions stay, without the link. |
| Track an application | Create application record → attach resume version → update status and notes. |

---

## 3. Specific Functional Requirements

Each requirement has a priority label that shows its release:

| Priority | Meaning | Release |
|---|---|---|
| **Must** | Required for the MVP | MVP |
| **Should** | Desirable if time permits | MVP, if time permits |
| **Later** | Planned for a future release | After the MVP |

A Must requirement can be conditional. FR-08 is Must, but it applies only if FR-07, which is Should, is implemented. The MVP can be released without either one, but FR-07 can never be released without FR-08. FR-59, FR-60 and FR-62 are conditional in the same way. Section 8.1.3 lists conditional requirements.

FR-01 to FR-27 keep their Version 1.0 numbers. FR-28 to FR-32 were added in Version 1.1. FR-33 to FR-46 were added in Version 1.2. FR-47 to FR-54 were added in Version 1.3. FR-55 to FR-65 were added in Version 1.4. FR-66 to FR-78 were added in Version 1.5. FR-79 to FR-89 are new in Version 1.6, which also reworded FR-10, FR-11, FR-12 and FR-52.

| ID | Feature | Requirement | Priority |
|---|---|---|---|
| FR-01 | Registration | The system shall allow a user to create an account using either an email address and password or Google sign-in. | Must |
| FR-02 | Login and logout | The system shall allow registered users to sign in with email and password or with Google, and securely end their sessions. | Must |
| FR-03 | Account isolation | The system shall ensure that a user can access only their own private career records and files. | Must |
| FR-04 | Profile management | The system shall allow users to create, view and update personal and contact details in their Career Profile. Academic details are stored as education records (FR-05). | Must |
| FR-05 | Career records | The system shall allow users to add, view, edit and delete career records of these types: education, skill, project, experience and achievement. A user may have several records of each type, including education. An internship shall be a subtype of experience, not a separate record type. | Must |
| FR-06 | Certificate upload | The system shall allow users to upload supported certificate files and associate each file with a category and metadata. Uploading a certificate shall not trigger AI extraction. | Must |
| FR-07 | Certificate extraction | When the user explicitly requests it, the system should extract available text and fields such as issuer, title, date and program using OCR/AI where possible. | Should |
| FR-08 | Extraction verification | The system shall show extracted details for user review and allow correction. It shall add them to the user's career profile as verified information only after the user confirms them. This applies wherever FR-07 is delivered. | Must |
| FR-09 | Certificate organization | The system shall allow users to search, filter, categorize, view and remove their stored certificates. | Must |
| FR-10 | Job description input | The system shall allow users to paste or enter a job description and analyze it without saving it. Users may optionally save it for future reference, with or without an application. If the text is empty or outside the length limits, the system shall explain what is allowed. | Must |
| FR-11 | Job analysis | The system shall identify relevant role details, skills, qualifications and keywords from an entered job description, and distinguish required items from preferred ones where the text allows. When external AI is not used, FR-82 applies. | Must |
| FR-12 | Profile matching | The system shall compare extracted job requirements with all of the user's career records: skills, education, projects, experience (including internships) and achievements. It shall combine exact keyword matching with AI-based semantic matching, and show the matches separately for each of these categories. | Must |
| FR-13 | Existing resume import | The system shall allow users to upload an existing resume in supported PDF or DOCX format. If the file type or size is not allowed, it shall explain what is allowed. | Must |
| FR-14 | Resume content extraction | After a resume is uploaded, the system shall automatically extract its readable text without using an external AI service. It shall support organizing the text into the sections listed in Section 3.5, either with external AI if the user consents (FR-70) or by hand (FR-71). It shall let the user review and correct the content. | Must |
| FR-15 | Existing resume tailoring | The system shall use the existing resume, job description and verified career information to suggest a tailored version. The user shall have confirmed the uploaded resume (FR-73) before it can be tailored. | Must |
| FR-16 | New resume generation | The system shall allow users to create a resume from their saved profile and selected career records without uploading an existing resume. | Must |
| FR-17 | AI regeneration | The system shall allow users to request AI-assisted regeneration or improvement of resume content or selected sections. | Must |
| FR-18 | Manual editing | The system shall allow users to review and manually edit generated resume content before export. | Must |
| FR-19 | Resume versioning | The system shall allow users to save and revisit multiple resume versions associated with different roles or applications. | Must |
| FR-20 | PDF export | The system shall generate a downloadable PDF resume from approved resume content. | Must |
| FR-21 | DOCX export | The system should generate an editable DOCX resume from approved resume content. | Later |
| FR-22 | LaTeX export | The system shall generate downloadable LaTeX source code (.tex) using a supported template so users can compile it in Overleaf or another LaTeX environment. | Must |
| FR-23 | Template selection | The system should allow users to select from a small set of clean resume templates, including a LaTeX-compatible option. | Should |
| FR-24 | Application tracking | The system shall allow users to create and update application records containing company, role, date, status and notes. | Must |
| FR-25 | Resume association | The system shall allow a user to associate a saved resume version with an application record. | Must |
| FR-26 | Dashboard summary | The system should display useful summaries such as saved certificates, resume versions, recent activity and application statuses. | Should |
| FR-27 | Record deletion | The system shall allow users to delete their own records and associated uploaded files, subject to retention and backup policies. | Must |
| FR-28 | Certificate download | The system shall allow users to download the original file of an individual stored certificate. | Must |
| FR-29 | Academic period organization | The system shall allow users to organize their certificates by academic year and semester, chosen from predefined options. Both fields shall be independently optional: a semester may be selected without an academic year, and an academic year without a semester. Semester options shall be Semester 1 to Semester 8. Academic year options shall cover the years relevant to the user's education. | Must |
| FR-30 | Custom collections | The system shall allow users to create and delete custom collections and organize their certificates within them. A certificate may belong to multiple collections. Deleting a collection shall not delete its certificates. | Must |
| FR-31 | Bulk certificate download | The system shall allow users to select multiple stored certificates and download their original files as a single ZIP file. | Must |
| FR-32 | Saving resume details to profile | The system should allow users to save information extracted from an uploaded resume to their Career Profile. Wherever this is delivered, the system shall present the extracted details for review and save only those the user selects and confirms. The resume itself does not need to be confirmed first (FR-73). | Should |
| FR-33 | Email verification | The system shall require email verification for every account registered with an email address and password. It shall create the account as unverified and send a verification link to the registered address. | Must |
| FR-34 | Unverified account restriction | The system shall not allow an unverified email/password account to access the dashboard or any other private feature. Resetting a password shall not verify the email address. | Must |
| FR-35 | Resending verification | The system shall allow a user with an unverified account to request a new verification email. | Must |
| FR-36 | Verification link expiry | Verification links shall expire. If a link is expired or invalid, the system shall explain this and offer a new one. | Must |
| FR-37 | Password reset | The system shall allow a user who has forgotten their password to request a reset link by email and set a new password. | Must |
| FR-38 | Google sign-in | The system shall allow new and returning users to register and sign in with a Google account, without separate CareerVault email verification. | Must |
| FR-39 | Secure Google authentication | Google sign-in shall use Google's own authentication process. The system shall never ask for, receive or store a user's Google password, and shall validate Google's response before starting a session. | Must |
| FR-40 | No automatic account merging | The system shall never merge accounts automatically. If Google sign-in returns an email address that already belongs to a password account, the system shall not create a duplicate account and shall ask the user to log in with that password account. | Must |
| FR-41 | Duplicate registration | If a user registers with an email address that already has an account, the system shall not create another account. It shall clearly say that the account exists, offer options to log in or reset the password, and limit repeated attempts. | Must |
| FR-42 | Dashboard access and profile prompt | After successful authentication, the system shall take the user to the dashboard without requiring a completed Career Profile. While the profile is incomplete, the dashboard shall show a prompt encouraging the user to complete it. | Must |
| FR-43 | Authentication errors | The system shall show a clear message and a way to recover when credentials are invalid, Google sign-in is cancelled or fails, or another authentication error occurs. A failed login message shall not reveal whether the email address or the password was incorrect. | Must |
| FR-44 | Manual login | After a user verifies their email address or resets their password, the system shall ask them to log in. It shall not start a session automatically. | Must |
| FR-45 | Password reset link security | Password reset links shall expire and shall work only once. If a link is expired, used or invalid, the system shall explain this and let the user request a new one. | Must |
| FR-46 | Forgot-password privacy | The forgot-password page shall show the same message whether or not an account exists for the email address entered. | Must |
| FR-47 | Certificate details and categories | The system shall require a title and a category for every certificate. Issuer and issue date shall be optional. The category shall be chosen from this predefined list: Course, Workshop, Internship, Competition, Achievement, Conference, Volunteering and Other. | Must |
| FR-48 | Collection naming | The system shall allow users to rename their collections and shall prevent a user from having two collections with the same name. Names shall be compared without regard to capital letters, leading or trailing spaces, or repeated spaces. Different users may use the same collection name. | Must |
| FR-49 | Career Profile details after deletion | Deleting a certificate shall not delete details the user previously confirmed and saved to their Career Profile. The system shall explain this before the user confirms the deletion. | Must |
| FR-50 | Updating certificate details from extraction | The system should allow confirmed AI-extracted details to update the certificate's own details. Wherever this is delivered, the system shall update only the fields the user explicitly confirms and shall never silently overwrite manually entered information. | Should |
| FR-51 | Duplicate upload warning | The system shall use SHA-256 file hashing to detect when an uploaded certificate is an exact duplicate of a certificate the same user already owns, or an uploaded resume is an exact duplicate of a resume the same user already owns. It shall warn the user and let them continue or cancel, and shall not reject the upload automatically. | Must |
| FR-52 | Deletion confirmation | The system shall ask the user to confirm before deleting a certificate, a collection, a career record, an uploaded resume or a saved job description. | Must |
| FR-53 | ZIP completeness and file names | The system shall never deliver an incomplete ZIP file. If selected files share a name, the system shall give them unique names inside the ZIP without changing the original files. | Must |
| FR-54 | Certificate filters | The system shall allow users to filter certificates by category, academic year, semester and collection. | Must |
| FR-55 | Profile and record fields | The system shall provide the fields listed in Section 3.4. It shall require the fields marked as required before saving that part of the profile, and shall allow the others to be left blank. | Must |
| FR-56 | Profile completeness | The system shall treat a Career Profile as complete when it has a full name, a contact email, at least one education record and at least one skill. It shall treat any other profile as incomplete for FR-42. | Must |
| FR-57 | Similar record detection | Before saving a new, edited or imported career record, the system shall compare it with the user's other records of the same type, using the matching rules in Section 3.4. | Must |
| FR-58 | Similar record handling | The system shall not save the same skill twice. For any other similar record, it shall show both versions and let the user keep the existing one, replace it or keep both. It shall never silently overwrite saved information. | Must |
| FR-59 | Record type for certificate details | The system shall let the user choose the record type that confirmed certificate details are saved as. It may suggest a type based on the certificate category, but the user shall be able to change it, and no category shall be mapped to a type automatically. This applies wherever FR-07 is delivered. | Must |
| FR-60 | Import selection and validation | When a user reviews details to import, the system shall leave every detail unselected by default. Imported details shall pass the same validation as manually entered information. This applies wherever FR-07 or FR-32 is delivered. | Must |
| FR-61 | Record source | The system shall store the source type of each career record: manual, certificate or resume. Manually entered information shall be treated as user-confirmed. Editing a record shall keep its source type. Replacing a record with information from another source shall change its source type to that of the new information. If the source file is deleted, the system shall keep the record and its source type, and remove the reference to the deleted file. | Must |
| FR-62 | Independence from the source | After details are confirmed and imported, the Career Profile and the original certificate or resume shall be independent. Changing one shall not change the other. This applies wherever FR-07 or FR-32 is delivered. | Must |
| FR-63 | Contact email | The system shall store the contact email separately from the login email. It shall initially fill in the contact email from the login email and allow the user to edit it. Changing it shall not affect login. | Must |
| FR-64 | Unconfirmed resume details | The system shall keep resume details that the user has not confirmed for the Career Profile with the uploaded resume, marked as unverified, until the user confirms them for the profile or deletes the resume. They shall never enter the verified Career Profile automatically. Confirming a resume (FR-73) does not confirm its details for the Career Profile. | Must |
| FR-65 | Date validation | The system shall not accept an end date that is before its start date. Ongoing records may have no end date. | Must |
| FR-66 | Resume title and target role | The system shall require a title for every uploaded resume. It shall initially fill in the title from the file name and allow the user to edit it. The target role shall be optional. | Must |
| FR-67 | Separate resume entries | The system shall save every uploaded resume as a separate entry. A newer resume shall never automatically replace an existing one. | Must |
| FR-68 | Raw extracted text | The system shall keep the raw extracted text separately from the user's corrected content until the resume is deleted. Corrections shall never change the raw text. | Must |
| FR-69 | Manual resume entry | If readable text cannot be extracted, including from a scanned or image-only file, the system shall explain the problem and let the user try again, upload another file or type the content directly into the resume. It shall not require the user to add that content to their Career Profile. | Must |
| FR-70 | External AI consent | Before using an external AI service to organize an uploaded resume into sections, the system shall explain what information will be sent and why, and obtain the user's explicit consent. It shall ask separately for each resume. This consent shall cover only section organization, not tailoring or any other AI processing. It may be reused when the same resume is read again for the same purpose. The user shall be able to withdraw it at any time. Withdrawing shall prevent future external AI processing for that resume, but shall not delete results already generated. | Must |
| FR-71 | Organizing without external AI | If the user declines external AI processing, the system shall show the raw extracted text and let the user organize it into the supported sections by hand. The user shall be able to consent later. A later AI result shall be handled as a new draft under FR-76. | Must |
| FR-72 | Resume drafts | The system shall automatically save incomplete corrections to an uploaded resume as an unconfirmed draft that the user can return to. | Must |
| FR-73 | Resume confirmation | The system shall let the user confirm that the reviewed content accurately represents their resume. Confirming shall save the content on the resume itself. It shall not create a resume version or add anything to the Career Profile. | Must |
| FR-74 | Minimum content for confirmation | The system shall require at least one section with content before a resume can be confirmed. Content only under "Other" shall be enough, with a warning that it could not be categorized. Missing sections shall produce a warning but shall not prevent confirmation. | Must |
| FR-75 | Reconfirmation after changes | Any change to the content of a confirmed resume shall remove its confirmation, and the user shall confirm it again before the next tailoring. Existing resume versions shall not change. In the MVP, the system shall not offer a way to restore the earlier confirmed content after changes are saved. | Must |
| FR-76 | Reading a resume again | The system shall allow users to repeat extraction on an uploaded resume. The result shall be a new draft that never overwrites the current content. The user shall be able to compare the two and replace content section by section. The system shall never replace the whole resume automatically. It shall delete the new draft once the user finishes comparing. If the user leaves before finishing, it shall keep the draft so that they can continue later. | Must |
| FR-77 | Original resume access | The system shall allow users to preview and download the original file of an uploaded resume. | Must |
| FR-78 | What is kept after resume deletion | Deleting an uploaded resume shall delete its original file, raw text, corrections, drafts and details not confirmed for the Career Profile. It shall not delete resume versions already saved, applications linked to those versions, or confirmed Career Profile records. Saved versions shall not depend on the deleted resume or its file. The system shall explain all of this before the user confirms the deletion. | Must |
| FR-79 | Saving a job description | The system shall require a role or title and the job description text to save a job description. The company name shall be optional. The system shall fill in the role from the analysis when available and allow the user to change it. Users shall be able to save a job description before or after analyzing it, and to edit its details and text later. | Must |
| FR-80 | Saved results and re-analysis | When a user opens a saved job description, the system shall show its previous analysis results and shall not run a new analysis automatically. It shall provide a Re-analyze button. A new full analysis shall replace the previous results only after it succeeds. Keyword-only results (FR-82) shall replace the previous results only if those were also keyword-only, and shall never replace a full AI-assisted analysis. | Must |
| FR-81 | Consent for AI job analysis | Before first using an external AI service for job analysis, the system shall explain what information will be sent and why, and obtain the user's explicit consent. This consent shall cover job analysis only and shall not be requested again for each job description. The user shall be able to withdraw it at any time, which shall prevent future external AI processing for job analysis. The system shall send only the information necessary for the analysis, and shall exclude unnecessary personal and contact details. | Must |
| FR-82 | Matching without external AI | If the user has not consented or the AI service is unavailable, the system shall show exact keyword matches only. It shall label these results as incomplete and shall not show an overall percentage. | Must |
| FR-83 | Match evidence | The system shall identify the career records that support each match and let the user open them. It shall not show a requirement as matched unless at least one of the user's own career records supports it. | Must |
| FR-84 | Overall match percentage | The system shall show an indicative overall match percentage with the category results. Required items shall count more than preferred ones. Requirements that career records cannot show, such as location or a work permit, shall be listed separately and shall not be counted. The system shall state that the percentage is an estimate and not a guarantee of suitability or selection. | Must |
| FR-85 | Missing requirements | The system shall list requirements that no career record supports as not found in the profile. It shall suggest adding them only if the user genuinely has the knowledge or experience, and shall never add them automatically. | Must |
| FR-86 | Analysis without career records | If the user has no career records, the system shall show the job requirements without a percentage and offer a way to add career information. | Must |
| FR-87 | Out-of-date results | The system shall show the date of saved analysis results. If the Career Profile or the job description text has changed since then, it shall tell the user and suggest re-analyzing. It shall mark evidence from deleted career records as no longer available. | Must |
| FR-88 | Unsaved results warning | The system shall warn the user before they leave analysis results that have not been saved. | Must |
| FR-89 | What is kept after job description deletion | Deleting a saved job description shall delete its text, details and analysis results. It shall not delete applications or resume versions linked to it, and shall remove only their link to it. The system shall explain this before the user confirms the deletion. | Must |

### 3.1 Resume Generation Rules

- The same verified career profile may be used to create different resume versions for different job descriptions.
- Users must be able to choose which career records are included in a resume.
- AI may rephrase or prioritize truthful information but must not create unsupported claims.
- The user must be able to inspect and edit generated content before export.
- The original uploaded resume must not be overwritten when a tailored version is created.
- LaTeX export must provide source code; compilation and final PDF rendering may occur in Overleaf or another external LaTeX editor.
- The initial release may provide a limited set of controlled templates rather than unrestricted visual layout editing.
- Information extracted from an uploaded resume shall be marked as unverified until the user confirms it for the Career Profile. Nothing shall enter the verified Career Profile automatically.
- Saving resume details to the Career Profile is optional. A user may tailor a confirmed resume without saving any of its details.
- Extracting text from an uploaded resume (FR-14) is required for resume processing and tailoring. It is separate from saving the extracted details to the Career Profile (FR-32), which is optional.
- An uploaded resume must be confirmed before it is tailored. Section 3.5 has the rules.

### 3.2 Certificate Processing Rules

- Uploading a certificate shall store the file and its user-entered metadata only. It shall not start AI extraction.
- AI extraction shall start only when the user explicitly requests it for a stored certificate.
- All upload, organization, viewing and download features shall work without AI extraction.
- The original uploaded certificate shall be retained separately from extracted metadata. Extraction, correction and organization shall never alter or replace it.
- The original file shall be kept until the user chooses to delete it under FR-09 or FR-27.
- Extracted information shall be marked as unverified until the user confirms it, and shall not be added to the career profile before then.
- If extraction fails or is incomplete, the user shall be able to enter or correct details manually.
- Academic year and semester may each be left blank, independently of each other. Certificates without them shall remain available in search, collections and downloads.
- Removing a certificate from a collection, or deleting the collection, shall not delete the certificate or remove it from other collections.
- The exact range of academic years offered will be finalized during implementation.
- Duplicate detection shall compare a file only with certificates owned by the same user, and shall never reveal anything about another user's files.
- Duplicate detection finds exact copies only. A new scan or photo of the same certificate is a different file and gives no warning.
- Collection name comparison applies to the user's other collections. It does not change how the name is displayed.
- If confirmed extracted details would replace manually entered details, the system shall show the user both and let the user choose which to keep.
- Extracted details the user has not confirmed belong to the certificate and are removed with it. Details already confirmed in the Career Profile are kept.
- If any selected file cannot be included in a ZIP, the system shall deliver no ZIP, explain the problem and let the user try again.
- Individual and ZIP downloads shall contain the original uploaded files and only files the requesting user owns.
- The system should support common document and image formats selected for the MVP; exact file types and size limits will be set during technical design.
- The detailed steps are shown in the [Certificate Vault user flow](../System-Design/User-Flows/02-Certificate-Vault.md).

### 3.3 Authentication Rules

- One email address shall belong to at most one CareerVault account, whichever sign-in method created it.
- Email verification under FR-33 applies only to accounts registered with an email address and password.
- An unverified user who resets their password shall still verify their email address before accessing the dashboard.
- The system shall ask a user to verify their email address at login only after they have entered the correct email address and password, so that the message does not reveal the account to anyone else.
- A user whose Google email belongs to an unverified password account shall still log in with that password account and complete its verification.
- The dashboard page is part of the MVP because it is where users arrive after authentication (FR-42). The summaries shown on it remain a Should priority (FR-26).
- Completing the Career Profile is encouraged but never a condition of dashboard access.
- The detailed steps are shown in the [Registration and Authentication user flow](../System-Design/User-Flows/01-Registration-and-Authentication.md).

### 3.4 Career Profile Rules

**Fields**

| Part of the profile | Required | Optional |
|---|---|---|
| Personal and contact details | Full name, contact email | Phone, location, links (such as LinkedIn or GitHub), summary |
| Education | Institution, qualification | Field of study, start and end dates, grade |
| Skill | Name | None |
| Project | Title, description | Technologies, link, start and end dates |
| Experience | Organization, role, start date | End date, location, description, subtype (such as Internship) |
| Achievement | Title | Issuer, date, description |

"Required" means required to save that part. It does not force a user to complete their profile.

**Matching**

Two records of the same type are similar when these fields match. Text shall be compared without regard to capital letters, leading or trailing spaces, or repeated spaces.

| Record type | Fields compared |
|---|---|
| Education | Institution and qualification |
| Skill | Name |
| Project | Title |
| Experience | Organization, role and start date |
| Achievement | Title and issuer |

**Other rules**

- "Verified" means that the user has confirmed the information. It does not mean that CareerVault has checked it with a college or employer.
- Records are compared only with the same user's records.
- Two achievements with the same title are also similar if one or both have no issuer.
- When a record is replaced, its source reference changes together with its source type.
- Personal and contact details hold one value each. If an imported value differs from a saved one, the system shall show both and let the user choose which to keep.
- Certificate extraction (FR-07), resume text extraction (FR-14) and saving resume details to the Career Profile (FR-32) are three separate features. Only FR-14 is required for the MVP.
- Updating a certificate's own details from extraction (FR-50) happens only as part of the user's confirmation. After that, FR-62 applies.
- Deleting a career record shall not change saved resume versions or the certificate or resume it came from.
- The detailed steps are shown in the [Career Profile user flow](../System-Design/User-Flows/03-Career-Profile.md).

### 3.5 Uploaded Resume Rules

**Sections**

| Section | Purpose |
|---|---|
| Contact Details, Summary, Education, Skills, Projects, Experience, Achievements | The seven supported sections. |
| Other | Keeps content that does not fit a supported section, so that nothing is discarded. |

**Two separate confirmations**

| | Confirming the resume (FR-73) | Saving details to the Career Profile (FR-32) |
|---|---|---|
| Meaning | The content accurately represents the user's resume. | The selected details should be added to the user's Career Profile. |
| Needed for tailoring | Yes | No |
| Changes the Career Profile | No | Yes, only the selected and confirmed details |
| Needs the other confirmation first | No | No |
| Priority | Must | Should |

**Other rules**

- Local extraction and external AI processing are separate steps. Local extraction reads the text without an external AI service and starts automatically. External AI processing starts only after consent.
- After consent is withdrawn, the user can still organize the resume by hand. External AI is not used for that resume again unless the user gives new consent.
- Sections organized by AI are suggestions until the user reviews them (NFR-11).
- If AI organization fails, the raw text shall be kept, and the user can try again or organize it by hand.
- Reading scanned or image-only resumes is not promised in the MVP.
- Duplicate detection for resumes shall compare a file only with the same user's resumes, and shall never reveal anything about another user's files. It finds exact copies only.
- The original file shall never be changed. Corrections apply only to the resume content.
- Changing only the title or target role does not change the resume content, so the resume stays confirmed.
- Deleting the new draft after a comparison does not delete the raw text (FR-68) or change the current content.
- Replacing a section after reading a resume again is a content change, so FR-75 applies.
- Saving reviewed content does not create a resume version. Versions are created only for tailored or generated results.
- The field, date and matching rules in Section 3.4 apply when details are saved to the Career Profile. They do not prevent a resume from being confirmed.
- The detailed steps are shown in the [Resume Studio user flow](../System-Design/User-Flows/04-Resume-Studio.md).

### 3.6 Job Description Analysis Rules

**Categories**

| Category | Career records compared |
|---|---|
| Skills | Skill records |
| Education | Education records |
| Projects | Project records |
| Experience and internships | Experience records, including those with the subtype "Internship" |
| Achievements | Achievement records |

**Results in different situations**

| Situation | What is shown |
|---|---|
| Consent given and AI available | Full results: matches, supporting records, missing requirements and an estimated percentage |
| Consent declined or withdrawn, or AI unavailable | Keyword matches only, labelled as incomplete, without a percentage |
| No career records | The job requirements without a percentage, and an offer to add career information |

**When re-analysis replaces saved results**

| New result | Previous results were full | Previous results were keyword-only |
|---|---|---|
| Full analysis succeeded | Replaced | Replaced |
| Keyword-only | Kept | Replaced |
| Failed | Kept | Kept |

**Other rules**

- Only information in the Career Profile is compared. Resume details not confirmed for the profile are not used (FR-64).
- Matches are grouped by the type of career record that supports them. One requirement may appear in more than one category.
- Exact keyword matching does not need external AI. Semantic matching does, so it needs the consent in FR-81.
- Consent for job analysis is separate from consent for organizing an uploaded resume (FR-70). Neither covers resume tailoring.
- Withdrawing consent does not remove results already saved. A user who declined or withdrew consent may agree later.
- Missing requirements shall be described as not found in the profile, not as something the user lacks.
- Learning recommendations for missing requirements are not provided.
- Users can open the supporting record and ignore a wrong match, but cannot correct individual matches in the MVP.
- The match percentage shall never be described as an ATS score.
- Adding or changing a career record does not change results already shown. The user selects Re-analyze to update them.
- After the text of a saved job description is edited, the previous results stay until they are replaced, and the user is asked to re-analyze.
- The detailed steps are shown in the [Job Description Analysis user flow](../System-Design/User-Flows/05-Job-Description-Analysis.md).

---

## 4. External Interface Requirements

### 4.1 User Interface

- The interface shall provide clear navigation between Dashboard, Career Vault, Resume Studio, Job Description Analyzer, Application Tracker and Profile.
- Forms shall provide labels, validation messages and clear success or failure feedback.
- AI extraction from a certificate shall be offered as a clearly labelled, separate action, not as part of the upload step.
- Local text extraction from an uploaded resume shall start automatically. Before any external AI service organizes the text, the interface shall show a clear notice and ask for consent. It shall also let the user withdraw that consent at any time.
- The interface shall show whether an uploaded resume is an unconfirmed draft or confirmed.
- After a resume is read again, the interface shall show the current and new content of each section for comparison.
- A saved job description shall have a Re-analyze button and show the date of its results.
- The match percentage shall always be shown with a note that it is an estimate. Keyword-only results shall be labelled as incomplete.
- Before external AI is first used for job analysis, the interface shall show a clear notice and ask for consent. It shall also let the user withdraw that consent at any time.
- The interface shall warn the user before they leave unsaved analysis results.
- Category, academic year and semester shall be selected from dropdown lists of predefined options.
- Before a deletion is confirmed, the interface shall explain what will be removed and what will be kept.
- Long-running actions such as file upload, extraction, ZIP preparation and resume generation shall show progress or status.
- The interface shall be responsive and usable on common desktop and mobile screen sizes.
- Users shall be able to review AI output before it is saved or exported.
- Where saving resume details is delivered (FR-32), users shall be able to select individual details before confirming what is saved to the Career Profile.
- Details offered for import shall be unselected by default, and any suggested record type shall be shown as a suggestion the user can change.
- When a similar record is found, the interface shall show both versions and the available choices.

### 4.2 Software Interfaces

| Interface | Purpose |
|---|---|
| Database | Persist user accounts, career records, job descriptions, resume versions and applications. |
| Object/file storage | Store original certificates and uploaded resumes securely. |
| OCR/document parser | Extract text from supported certificate files on request, and from supported resume files automatically after upload. Reading scanned or image-only resumes is not promised in the MVP. |
| AI service/API | Analyze job descriptions, extract structured details and assist with resume content. Compare job requirements with career records. Organizing an uploaded resume into sections requires the user's consent (FR-70), and so does job analysis (FR-81). |
| Document generation | Generate PDF and LaTeX source from structured resume data. DOCX generation is planned for a later release. |
| Google authentication | Confirm the identity of users who choose Google sign-in. |
| Email delivery service | Send verification and password-reset emails. |
| Deployment platform | Host the web application and supporting services. |

### 4.3 File Interfaces

The MVP shall accept supported certificate uploads and existing resumes in PDF or DOCX. The exact upload limits, MIME-type allowlist and file-size limits shall be confirmed during implementation.

MVP resume exports shall be PDF and LaTeX source. DOCX export is planned for a later release. This does not affect DOCX resume import (FR-13), which remains in the MVP.

Stored certificates shall be downloadable individually in their original format, or together as a ZIP file. The original file of an uploaded resume shall be available to preview and download.

### 4.4 External Service Failure

If an AI, OCR or file service is unavailable, the system shall communicate the failure clearly, avoid silently saving incomplete results as verified data, and allow manual entry or retry where practical. For an uploaded resume, manual entry means typing into the resume itself, not the Career Profile (FR-69).

If the AI service is unavailable during job analysis, the system shall explain the problem and fall back to keyword matching (FR-82).

If Google sign-in or the email delivery service is unavailable, the system shall explain the problem and allow the user to try again. A failed verification email shall not mark the account as verified.

If a password-reset email cannot be sent, the forgot-password page shall still show its usual message (FR-46), because an error shown only for real accounts would reveal that they exist. The user can request another link.

---

## 5. Non-Functional Requirements

| ID | Quality attribute | Requirement |
|---|---|---|
| NFR-01 | Security | All private career records and files shall require authentication and user-level authorization. |
| NFR-02 | Privacy | The system shall collect and expose only information needed for its stated features and shall not make user documents public by default. It shall not send uploaded resume text to an external AI service for section organization without the consent required by FR-70. It shall not send job descriptions or career records to an external AI service for job analysis without the consent required by FR-81, and shall send only the information necessary for the analysis. |
| NFR-03 | Data integrity | The system shall preserve original uploaded files and distinguish raw extracted data from user-corrected and user-verified data. |
| NFR-04 | Reliability | The system shall provide clear error states and avoid losing user changes during ordinary workflows. |
| NFR-05 | Usability | Core workflows shall use clear labels, understandable feedback and a consistent interface. |
| NFR-06 | Performance | Common navigation and saved-record views should respond promptly under normal expected MVP usage; file and AI operations may take longer and shall show progress. |
| NFR-07 | Maintainability | The application shall use modular components and documented interfaces so features can be changed independently. |
| NFR-08 | Scalability | The data model shall support multiple independent users and allow future expansion to institutional features. |
| NFR-09 | Portability | The web application shall work on current mainstream browsers and responsive screen sizes. |
| NFR-10 | Accessibility | The interface should use semantic structure, keyboard-accessible controls, readable contrast and descriptive form labels. |
| NFR-11 | AI transparency | AI-generated suggestions shall be identifiable as suggestions and shall remain subject to user review. |
| NFR-12 | Export quality | Generated resumes shall use selectable text where possible and maintain consistent section hierarchy and readable formatting. |

---

## 6. Data Requirements and High-Level Model

### 6.1 Core Data Entities

| Entity | Representative information |
|---|---|
| User | Account identifier, login email, sign-in method, email verification status, authentication reference, account settings, and consent for AI job analysis (including whether it was withdrawn). |
| CareerProfile | Owner, full name, contact email (separate from the login email), phone, location, links and summary. |
| CareerRecord | Owner, record type (education, skill, project, experience or achievement), the fields for that type, experience subtype (such as Internship), source type (manual, certificate or resume) and source reference (if the source still exists). |
| Certificate | Owner, file reference, SHA-256 file hash, title, category, issuer (optional), issue date (optional), academic year (optional), semester (optional), extracted text and verification status. |
| CertificateCollection | Owner and collection name (unique for each owner). |
| CollectionMembership | Link between one certificate and one collection. |
| JobDescription | Owner, role or title, company (optional), source text and created/updated dates. |
| JobAnalysis | Job description, analysis date, type (full or keyword-only), role details, requirements (each marked as required, preferred or not shown by career records) and overall percentage (full results only). |
| RequirementMatch | Requirement, category, match type (exact or semantic) and reference to the supporting career record (if it still exists). |
| Resume | Owner, title, target role (optional), structured content by section, source type and created/updated dates. If uploaded, also: original file reference, SHA-256 file hash, raw extracted text, confirmation status (unconfirmed draft or confirmed), consent for AI section organization (including whether it was withdrawn), and any unfinished draft from reading the file again. |
| ResumeVersion | Owner, source resume reference (if it was created from an uploaded resume that still exists), version history, selected career records, job description reference (if it still exists) and generated content. |
| Application | Company, role, application date, status, notes, linked resume version and job description reference (optional). |

### 6.2 Data Relationships

- One email address belongs to at most one user account.
- One user owns one primary career profile and may own many career records.
- Education is stored as career records, not as fields of the CareerProfile, so one user may have several education records.
- A career record may reference at most one source: a certificate or an uploaded resume with the same owner. Deleting the source removes the reference but keeps the record and its source type.
- One user may upload many certificates; each certificate belongs to one user.
- One user may create many certificate collections; each collection belongs to one user. Collection names are unique for each user, not across all users, using the comparison rules in FR-48.
- Two certificates owned by the same user may have the same file hash, because the user may choose to keep a duplicate.
- Certificates and collections have a many-to-many relationship: a collection may contain many certificates, and a certificate may belong to zero, one or many collections. Each CollectionMembership links one certificate to one collection, and the same pair shall not be linked twice.
- A certificate and the collections it belongs to must have the same owner.
- Deleting a collection removes only the collection and its memberships. Deleting a certificate removes that certificate and its memberships, but not the collections or any details already confirmed in the Career Profile.
- Details extracted from a certificate or uploaded resume stay with that source as unverified data. Only details the user confirms are saved to the CareerProfile or as CareerRecords.
- One user may save many job descriptions, resumes and applications.
- A resume may have multiple saved versions. A version created from an uploaded resume may exist without it: deleting that resume removes the reference but keeps the version and any applications linked to it.
- Because a version can outlive the resume it came from, each version records its own owner.
- Two resumes owned by the same user may have the same file hash, because the user may choose to keep a duplicate.
- The raw text, resume content and any new draft of an uploaded resume belong to that resume and are deleted with it.
- Confirming a resume changes only that resume. It creates no ResumeVersion, CareerProfile or CareerRecord data.
- An application may reference one resume version, while a resume version may be associated with more than one application if the user chooses.
- A saved job description has at most one JobAnalysis, because new results replace the previous ones when FR-80 allows it. Its type (full or keyword-only) decides whether they may.
- One JobAnalysis has many requirements, and one requirement may be supported by several career records of different types.
- A match may reference only career records with the same owner as the job description. Deleting a career record keeps the match but marks its evidence as no longer available.
- An application may reference one job description, and so may a resume version. Deleting the job description removes the reference but keeps the application and the version.
- An analysis that is not saved is not stored as a JobDescription or JobAnalysis.
- Uploaded files shall be referenced through secure storage identifiers rather than exposed public file paths.

### 6.3 Single Source of Truth

Career information shall be maintained as structured records independent of any one resume file. Resume versions shall store a snapshot of the content used at generation time so that later profile updates do not unexpectedly alter previously saved resumes. Editing, reading again or deleting an uploaded resume shall not alter saved versions either.

---

## 7. Constraints, Assumptions and Dependencies

### 7.1 Constraints

- The first release is a student/job-seeker product, not a full institutional placement management system.
- AI and OCR accuracy depends on input quality, model capability and external service availability.
- PDF parsing may be less reliable for scanned, image-only or complex multi-column resumes. Reading scanned or image-only resumes is not promised in the MVP.
- LaTeX output will be based on supported templates and may require user compilation in an external editor.
- ATS behaviour varies by employer and platform; the product can improve structure and relevance but cannot guarantee a score or outcome.

### 7.2 Assumptions

- Users have internet access and a supported web browser.
- Users provide truthful and accurate profile information.
- Users have the right to upload and process the certificates and resumes they provide.
- Users will review extracted and generated information before relying on it.
- External AI, OCR, Google authentication, email delivery, database, storage and hosting services can be configured for the application.

### 7.3 Dependencies

The implementation may depend on a web framework, relational database, ORM, authentication library, secure object storage, document parsing/OCR tools, an AI API, Google authentication, an email delivery service and document generation libraries. Exact vendors and versions shall be confirmed in the technical design and recorded in the project README.

---

## 8. MVP Scope and Future Enhancements

### 8.1 MVP – Initial Release

#### 8.1.1 Required for the MVP (Must)

| Area | MVP scope | Requirements |
|---|---|---|
| Accounts | Registration and login with email/password or Google, logout and private user workspace. | FR-01 to FR-03, FR-38 to FR-41, FR-43 |
| Account recovery and verification | Mandatory email verification, resending, expiring links, secure password reset and manual login afterwards. | FR-33 to FR-37, FR-44 to FR-46 |
| Dashboard access | Dashboard page after authentication, with a prompt to complete the Career Profile. | FR-42 |
| Profile | Personal and contact details, and separate education, skill, project, experience and achievement records, with required fields and date checks. | FR-04, FR-05, FR-55, FR-63, FR-65 |
| Profile | Completeness rule, similar-record handling, record sources and confirmed record deletion. | FR-52, FR-56 to FR-58, FR-61 |
| Career Vault | Certificate upload, manual metadata entry, predefined categories, duplicate warnings, search, filtering, viewing and confirmed deletion. | FR-06, FR-09, FR-27, FR-47, FR-49, FR-51, FR-52, FR-54 |
| Career Vault | Individual download, optional academic year and semester organization, custom collections with unique names and complete bulk ZIP download. | FR-28 to FR-31, FR-48, FR-53 |
| Job analysis | Paste a job description, extract role requirements and keywords, and identify matches and gaps by category, with supporting records, an estimated percentage and missing requirements. | FR-10 to FR-12, FR-83 to FR-86 |
| Job analysis | Optional saving, saved results with manual re-analysis, consent before external AI, keyword-only matching without it, notices for outdated or unsaved results, and confirmed deletion. | FR-52, FR-79 to FR-82, FR-87 to FR-89 |
| Resume | Upload and parse an existing resume; create a new resume from saved information; AI-assisted tailoring and regeneration. | FR-13 to FR-17 |
| Uploaded resume files | Title and optional target role, separate entries, duplicate warnings, preview and download of the original, and confirmed deletion that keeps saved versions. | FR-51, FR-52, FR-66, FR-67, FR-77, FR-78 |
| Uploaded resume content | Raw text kept separately, manual entry, consent before external AI organizes sections, which can be withdrawn, automatic drafts, confirmation and reconfirmation, and reading again with section-by-section comparison. Unconfirmed details stay with the resume. | FR-64, FR-68 to FR-76 |
| Editing and export | Review/edit content; PDF and LaTeX source export. | FR-18, FR-20, FR-22 |
| Versions | Save and revisit generated resume versions. | FR-19 |
| Applications | Basic application records, status updates and linked resume versions. | FR-24, FR-25 |

#### 8.1.2 Included in the MVP if time permits (Should)

| Area | Scope | Requirements |
|---|---|---|
| Extraction | Basic OCR/AI-assisted certificate extraction, run only on user request, subject to feasibility. If delivered, user review and confirmation is mandatory, including before updating the certificate's own details (see Section 8.1.3). | FR-07, FR-50 |
| Resume details | Save details from an uploaded resume to the Career Profile. If delivered, user selection and confirmation is mandatory (see Section 8.1.3). | FR-32 |
| Templates | Choice from a small set of clean resume templates. | FR-23 |
| Dashboard summaries | Basic summaries and recent activity. | FR-26 |

#### 8.1.3 Conditional requirements (Must, if the related feature is implemented)

| Requirement | Priority | Applies only if | Meaning |
|---|---|---|---|
| FR-08 Extraction verification | Must | FR-07 Certificate extraction (Should) is implemented | Extraction cannot be released without user review and confirmation. If FR-07 is not implemented, FR-08 does not apply and does not block the MVP. |
| FR-59 Record type for certificate details | Must | FR-07 Certificate extraction (Should) is implemented | The user always chooses the record type. If FR-07 is not implemented, FR-59 does not apply. |
| FR-60 Import selection and validation | Must | FR-07 or FR-32 (both Should) is implemented | Nothing is preselected, and imported details are checked like typed ones. If neither is implemented, FR-60 does not apply. |
| FR-62 Independence from the source | Must | FR-07 or FR-32 (both Should) is implemented | Later changes to the profile or the source do not affect each other. If neither is implemented, FR-62 does not apply. |

### 8.2 Future Enhancements (Later)

- DOCX resume export (FR-21). This is a planned product feature, not an MVP priority.
- Institutional dashboards and placement-cell workflows.
- Advanced visual resume editor with drag-and-drop layout controls.
- Additional resume templates and more detailed template customization.
- Automated application reminders and calendar integration.
- Analytics on application progress and resume versions.
- More advanced parsing for scanned documents and complex resume layouts.
- Optional integrations with cloud drives or job platforms, subject to user permission and service availability.

### 8.3 Explicitly Out of Scope for the MVP

- Automatically applying to jobs on behalf of users.
- Guaranteeing ATS scores, interview calls or job offers.
- A public social network or public certificate directory.
- Full college placement management and recruiter portals.
- Unrestricted AI-generated claims not supported by user-provided information.
- Learning recommendations for missing job requirements.
- Correcting individual job match results.

---

## 9. Acceptance Criteria

The MVP will be considered ready for initial release when the following end-to-end checks pass. AC-01 to AC-12 come from Version 1.0. AC-13 to AC-20 were added in Version 1.1. AC-21 to AC-34 were added in Version 1.2. AC-35 to AC-44 were added in Version 1.3. AC-45 to AC-57 were added in Version 1.4. AC-58 to AC-75 were added in Version 1.5. AC-76 to AC-89 are new in Version 1.6, which also reworded AC-11.

| ID | Acceptance condition |
|---|---|
| AC-01 | A new user can register, log in and access a private workspace. |
| AC-02 | A user can create and update profile information and career records. |
| AC-03 | A user can upload a certificate, add or correct its metadata, and find it later in the Career Vault. |
| AC-04 | A user can enter a job description and receive a structured summary of role requirements. |
| AC-05 | A user can upload a supported existing resume, review and confirm its extracted content, and create a tailored version. |
| AC-06 | A user with no existing resume can select saved career information and generate a new resume. |
| AC-07 | A user can request AI-assisted regeneration, review the result and edit it before export. |
| AC-08 | A user can save more than one resume version and reopen a previously saved version. |
| AC-09 | A user can download a PDF and a LaTeX source file from supported resume content. |
| AC-10 | A user can create an application record and associate it with a saved resume version. |
| AC-11 | One user cannot access another user's private profile, certificates, resumes, job descriptions or applications. |
| AC-12 | If extraction or AI processing fails, the system displays a useful error and does not mark unverified output as verified. |
| AC-13 | Uploading a certificate completes without starting AI extraction. |
| AC-14 | If certificate extraction is delivered, it runs only when requested, leaves the original file unchanged, and adds details to the career profile only after the user confirms them. |
| AC-15 | A user can download the original file of an individual certificate. |
| AC-16 | A user can organize certificates by academic year and semester, and can save a certificate with either or both left blank. |
| AC-17 | A user can create a custom collection and organize certificates within it. |
| AC-18 | A user can select several certificates and download a ZIP containing exactly the original files selected. |
| AC-19 | A user can add one certificate to several collections, and deleting one of those collections leaves the certificate and its other collections intact. |
| AC-20 | If saving resume details is delivered, a user can review details extracted from an uploaded resume and save only the ones they select and confirm. Unconfirmed details do not appear in the Career Profile. |
| AC-21 | Registering with an email address and password creates an unverified account and sends a verification link to that address. |
| AC-22 | An unverified email/password account cannot open the dashboard. After verifying the email address, the same user can log in and open it. |
| AC-23 | An expired verification link does not verify the account, and the user can request a new link that works. |
| AC-24 | A user who has forgotten their password can set a new one through an emailed link and log in with it. The old password no longer works. |
| AC-25 | A new and a returning user can both sign in with Google and reach the dashboard without a separate CareerVault verification email. The Google password is entered only on Google's page. |
| AC-26 | If Google sign-in is cancelled or fails, no session starts, and the user sees a clear message and can try again or use email and password. |
| AC-27 | Signing in with Google using the email address of an existing password account does not create or merge an account. The user is asked to log in with their password. |
| AC-28 | Registering with an email address that already has an account does not create another one. The user is told and can choose to log in or reset the password. Repeated attempts are limited. |
| AC-29 | An authenticated user with an incomplete Career Profile reaches the dashboard and sees a prompt to complete it. |
| AC-30 | Logging in with invalid credentials starts no session, shows a clear message, and lets the user try again or reset the password. The message is the same for an unknown email address and a wrong password. |
| AC-31 | After verifying an email address or resetting a password, the user is not logged in until they enter their email address and password. |
| AC-32 | A password reset link that has expired or already been used does not change the password, and the user can request a new link that works. |
| AC-33 | An unverified user who resets their password remains unverified and cannot open the dashboard until they verify their email address. |
| AC-34 | The forgot-password page shows the same message for an email address with an account and one without. |
| AC-35 | A user can save a certificate with only a title and a category, but not without either one. The category list contains exactly Course, Workshop, Internship, Competition, Achievement, Conference, Volunteering and Other. |
| AC-36 | A user can select a semester without an academic year, and an academic year without a semester, from predefined options. The semester options are Semester 1 to Semester 8. |
| AC-37 | A user can rename a collection, but cannot create or rename one to a name they already use. Names that differ only in capital letters or extra spaces, such as "My Internships" and " my  internships ", count as the same. Two different users can use the same name. |
| AC-38 | Before deleting a certificate, the user is told that details already confirmed in the Career Profile will stay. After deletion, those details are still there. |
| AC-39 | If certificate extraction can update a certificate's own details, only the fields the user confirms change, and manually entered details are not replaced without the user's agreement. |
| AC-40 | Uploading an exact copy of a file the user already owns shows a warning, even if the file name is different, and the user can continue or cancel. A copy of another user's file shows no warning. |
| AC-41 | Deleting a certificate or a collection requires confirmation. If the user cancels, nothing changes. |
| AC-42 | If any selected file cannot be included, no ZIP is delivered and the user sees a clear error. |
| AC-43 | Selected files with the same name all appear in the ZIP under unique names, with their contents unchanged. |
| AC-44 | A user can filter certificates by category, academic year, semester and collection. |
| AC-45 | A profile part or career record cannot be saved without its required fields, and can be saved with every optional field blank. |
| AC-46 | The dashboard prompt is shown until the profile has a full name, a contact email, one education record and one skill, and is not shown once all four are present. |
| AC-47 | A user can save several education records, and can edit or delete one without affecting the others. |
| AC-48 | A user cannot save the same skill twice, even with different capital letters or extra spaces. |
| AC-49 | Saving a record similar to an existing one, including an achievement with the same title where one or both have no issuer, shows both versions. The user can keep the existing one, replace it or keep both, and nothing changes before they choose. |
| AC-50 | If certificate extraction is delivered, the user chooses the record type for confirmed details and can change any suggested type. No category is saved as a type automatically. |
| AC-51 | If importing certificate or resume details is delivered, no detail is selected when the review opens, and invalid details cannot be saved until corrected. |
| AC-52 | Each career record has a source type, which stays the same when the record is edited and changes to that of the new information when it is replaced. Deleting the source certificate or resume leaves the record and its source type, with no reference to the deleted file. |
| AC-53 | If importing certificate or resume details is delivered, editing an imported record does not change its source, and editing the source does not change the record. |
| AC-54 | The contact email starts as the login email. Changing it does not change the email address used to log in. |
| AC-55 | Resume details the user has not confirmed for the Career Profile stay with the resume as unverified, even if the resume itself is confirmed. They do not appear in the Career Profile and are removed when the resume is deleted. |
| AC-56 | An end date before the start date is rejected with a clear message. An ongoing record can be saved without an end date. |
| AC-57 | Deleting a career record requires confirmation. If the user cancels, nothing changes. Saved resume versions stay the same either way. |
| AC-58 | An uploaded resume cannot be saved without a title. The title starts as the file name and can be edited, and the target role can be left blank. |
| AC-59 | Uploading an exact copy of a resume the user already owns shows a warning, even if the file name is different, and the user can continue or cancel. A copy of another user's resume shows no warning. |
| AC-60 | Uploading a newer resume creates a separate entry and leaves existing resumes unchanged. |
| AC-61 | Text extraction starts after a successful resume upload without another user action. No resume text is sent to an external AI service for section organization before the user consents. |
| AC-62 | Before external AI organizes a resume, the user sees what will be sent and why, and can agree or decline. Agreeing for one resume does not apply to another resume or to tailoring. |
| AC-63 | A user who declines external AI processing sees the raw text, can organize it into sections and confirm the resume without AI, and can agree later without losing that work. |
| AC-64 | If no readable text is found, the user sees an explanation and can try again, upload another file or type content into the resume. Typed content does not appear in the Career Profile. |
| AC-65 | Content that does not fit a supported section is kept under "Other". Correcting the resume changes neither the raw text nor the original file. |
| AC-66 | A user who leaves before finishing a review finds their corrections saved as an unconfirmed draft. |
| AC-67 | An unconfirmed resume cannot be tailored. Confirming it makes tailoring available, creates no resume version and adds nothing to the Career Profile. |
| AC-68 | A resume with no content cannot be confirmed. A resume with missing sections, or with content only under "Other", shows a warning and can still be confirmed. |
| AC-69 | Changing the content of a confirmed resume removes its confirmation and prevents tailoring until the user confirms again. Existing resume versions stay the same, and no option to restore the earlier content is offered. Changing only the title or target role keeps the confirmation. |
| AC-70 | Reading a resume again changes nothing in the current content until the user replaces a section. Only the sections the user chooses are replaced. |
| AC-71 | A user can preview the original file of an uploaded resume and download it. The downloaded file is identical to the one uploaded. |
| AC-72 | Deleting an uploaded resume requires confirmation, after the user is told what will be deleted and kept. If the user cancels, nothing changes. After deletion, the original file, raw text, corrections and drafts are gone, while saved versions still open and linked applications and confirmed Career Profile records remain. |
| AC-73 | Reading a resume again for the same purpose reuses consent already given for that resume. After the user withdraws it, no text from that resume is sent to an external AI service unless they give new consent, and results already generated are still there. |
| AC-74 | A user who leaves partway through a comparison can return and continue with the same new draft. Once they finish comparing, that draft is deleted. |
| AC-75 | If saving resume details is delivered, a user can save selected details to the Career Profile from a resume they have not confirmed, but only after reviewing, selecting and confirming those details. Doing so does not confirm the resume. |
| AC-76 | A user can analyze a job description without saving it, and it does not appear among their saved job descriptions afterwards. |
| AC-77 | A user can save a job description before or after analyzing it. It cannot be saved without a role or title and the text, and can be saved without a company. |
| AC-78 | Opening a saved job description shows its previous results without running a new analysis. A new analysis runs only when the user selects Re-analyze. |
| AC-79 | If re-analysis fails, the previous results are unchanged. If a full analysis succeeds, its results replace them. Keyword-only results replace previous keyword-only results, but never a full AI-assisted analysis. |
| AC-80 | Matches are shown separately for skills, education, projects, experience (including internships) and achievements. Each match names at least one of the user's own career records, which the user can open. |
| AC-81 | A requirement that no career record supports is never shown as matched, even if the AI service suggests a match. |
| AC-82 | The overall percentage is shown with a statement that it is an estimate and not a guarantee. With everything else equal, missing a required item lowers it more than missing a preferred one. Items such as location are listed separately and do not change it. |
| AC-83 | Requirements not found in the profile are listed, with a suggestion to add them only if the user genuinely has them. Nothing is added to the Career Profile automatically. |
| AC-84 | Before a user consents, nothing is sent to an external AI service for job analysis. The user is asked once, sees what will be sent and why, and can withdraw later. After withdrawal, nothing more is sent. Only information necessary for the analysis is sent, without unnecessary personal and contact details from the profile, such as phone number and email address. |
| AC-85 | If the user has not consented or AI is unavailable, keyword matches are shown, labelled as incomplete, without a percentage. |
| AC-86 | A user with no career records sees the job requirements without a percentage, and a way to add career information. |
| AC-87 | Saved results show their analysis date. After the profile or the job description text changes, the user is told that the results may be out of date, and the results themselves do not change. Evidence from a deleted record is marked as no longer available. |
| AC-88 | A user who tries to leave unsaved analysis results is warned and can stay on the page. |
| AC-89 | Deleting a saved job description requires confirmation, after the user is told what will be deleted and kept. If the user cancels, nothing changes. After deletion, linked applications and resume versions still open, without the link. |

Testing shall include normal workflows, invalid inputs, service failures, file validation, authorization checks and representative resume/certificate samples.

---

## 10. Glossary

| Term | Meaning |
|---|---|
| ATS | Applicant Tracking System – software employers may use to receive, parse and manage applications. |
| Authentication | Confirming who a user is before giving access to private data. |
| Email verification | Confirming that a user controls the email address they registered, by opening a link sent to it. |
| Career Vault | The user's private repository of certificates and structured professional information. |
| Career Profile | The user's verified personal, academic and career information: personal and contact details plus career records. |
| Career record | One entry in the Career Profile: an education, skill, project, experience or achievement. |
| Source type | How a career record was added: manual, certificate or resume. |
| Verified information | Information the user has typed or confirmed. CareerVault does not check it with a college or employer. |
| Certificate Vault | The certificate storage, organization and download part of the Career Vault. |
| Collection | A named group of certificates created by a user. A certificate can be in more than one. |
| SHA-256 file hash | A fixed-length fingerprint calculated from a file's contents. Identical files always have the same hash, whatever their names. |
| OCR | Optical Character Recognition – technology used to detect text in images or scanned documents. |
| LaTeX | A document preparation system; CareerVault will provide source code that can be compiled externally. |
| Overleaf | An online LaTeX editor and collaboration platform. |
| Local extraction | Reading the text of an uploaded file without sending it to an external AI service. Where it runs is decided during technical design. |
| External AI processing | Sending text to an outside AI service, for example to suggest how to organize a resume into sections. |
| Raw text | Exactly what extraction read from a file, kept separately from the user's corrections. |
| Unconfirmed draft | Resume content that has been saved but that the user has not confirmed, or has changed since confirming. |
| Confirmed resume | An uploaded resume whose content the user has confirmed as accurate. This does not add anything to the Career Profile. |
| Resume version | A saved snapshot of tailored or generated resume content created for a particular role or application. |
| Requirement (of a job) | One thing a job description asks for. It may be required or only preferred. |
| Exact keyword match | The same words found in a job description and a career record. It does not need external AI. |
| Semantic match | The same meaning found in different words, using external AI. |
| Evidence | The career record that supports a match. |
| Missing requirement | A job requirement that no career record supports. The user may still have it but not have added it. |
| Match percentage | An estimate of how much of a job description the Career Profile supports. It is not an ATS score or a guarantee. |
| Keyword-only results | Analysis results produced without external AI. They are incomplete and have no percentage. |
| Structured career data | Information stored in defined fields rather than only as free-form document text. |
| AI-assisted | Generated or analyzed with an AI service, with user review before final use. |

---

## Appendix A – Revision History

| Version | Status | Summary |
|---|---|---|
| 1.0 | Archived | Initial finalized baseline. |
| 1.1 | Superseded | Requirements reconciliation, detailed below. |
| 1.2 | Superseded | Authentication requirements, detailed below. |
| 1.3 | Superseded | Certificate Vault requirements, detailed below. |
| 1.4 | Superseded | Career Profile requirements, detailed below. |
| 1.5 | Superseded | Uploaded resume requirements, detailed below. |
| 1.6 | Current | Job Description Analysis requirements, detailed below. |

### Changes from Version 1.0 to 1.1

| Topic | Change | Sections affected |
|---|---|---|
| DOCX export | FR-21 moved from Should to Later. DOCX resume import is unaffected. | 1.3, 2.1, 3, 4.2, 4.3, 8.1, 8.2 |
| Certificate extraction | Runs only on explicit user request; confirmation is required before details enter the career profile. FR-07 remains Should. | 1.3, 2.4, 2.5, 3 (FR-06 to FR-08), 3.2, 4.1, 4.2, 8.1, 9 (AC-13, AC-14) |
| Original files | Clarified that no processing alters the original, which is kept until the user deletes it. | 3.2 |
| Certificate Vault | Added individual download, academic year and semester organization, custom collections and ZIP download as Must. | 2.1, 2.5, 3 (FR-28 to FR-31), 3.2, 4.1, 4.3, 6.1, 6.2, 8.1, 9 (AC-15 to AC-18), 10 |
| Collections | A certificate may belong to multiple collections, and deleting a collection keeps its certificates. Data model changed to many-to-many. | 2.5, 3 (FR-30), 3.2, 6.1, 6.2, 9 (AC-19), 10 |
| Academic period | Academic year and semester are both optional. | 2.5, 3 (FR-29), 3.2, 6.1, 8.1, 9 (AC-16) |
| Resume details | Details extracted from an uploaded resume may be saved to the Career Profile, but only those the user selects and confirms. Added as Should. | 1.3, 2.4, 2.5, 3 (FR-32), 3.1, 4.1, 6.1, 6.2, 8.1, 9 (AC-20), 10 |
| Scope clarity | Split MVP scope into Must and Should, linked it to requirement IDs, and listed items already required in Section 3 but missing from the v1.0 scope table. | 3, 8.1 |
| Dashboard wording | FR-26 changed from "shall" to "should" to match its existing Should priority. | 3 |

### Changes from Version 1.1 to 1.2

No requirement was removed and no existing priority changed. All new requirements have Must priority.

| Topic | Change | Sections affected |
|---|---|---|
| Sign-in methods | FR-01 and FR-02 previously said only "supported credentials" and "sign in". They now name email/password and Google. | 2.1, 3 (FR-01, FR-02, FR-38, FR-39), 4.2, 7.2, 7.3, 8.1, 9 (AC-25, AC-26) |
| Email verification | Added mandatory verification, blocked access until verified, resending and link expiry. | 2.5, 3 (FR-33 to FR-36), 3.3, 4.2, 4.4, 6.1, 8.1, 9 (AC-21 to AC-23, AC-33), 10 |
| Password reset | Added password reset by emailed link. Links expire and work once, and a reset does not verify the email address. | 2.1, 2.5, 3 (FR-34, FR-37, FR-45), 3.3, 8.1, 9 (AC-24, AC-32, AC-33) |
| Manual login | Users log in themselves after verifying their email or resetting their password. | 2.5, 3 (FR-44), 8.1, 9 (AC-31) |
| Google verification | Google users need no separate CareerVault email verification. | 3 (FR-38), 3.3, 9 (AC-25) |
| Account privacy | Failed logins and the forgot-password page do not reveal whether an account exists. | 3 (FR-43, FR-46), 3.3, 4.4, 9 (AC-30, AC-34) |
| Account merging | Accounts are never merged automatically, and one email address has at most one account. | 3 (FR-40), 3.3, 6.2, 9 (AC-27) |
| Duplicate registration | The user is told that the account exists, and repeated attempts are limited. | 3 (FR-41), 9 (AC-28) |
| First login | Users now reach the dashboard before creating a profile. Version 1.1 placed profile creation first. | 2.5, 3 (FR-42), 3.3, 8.1, 9 (AC-29) |
| Dashboard | The dashboard page is required because users arrive there. Its summaries (FR-26) remain Should. | 3.3, 8.1 |
| Authentication errors | Added clear messages and recovery for authentication problems. | 3 (FR-43), 4.4, 9 (AC-26, AC-30) |

### Changes from Version 1.2 to 1.3

No requirement was removed and no existing priority changed. FR-50 has Should priority because it depends on certificate extraction (FR-07). The other new requirements have Must priority. The decision IDs come from the Certificate Vault user flow.

| Topic | Change | Decision | Sections affected |
|---|---|---|---|
| Required details | Title and category are mandatory; issuer and issue date are optional. Categories come from a predefined list of eight. | CERT-01 | 2.5, 3 (FR-47), 4.1, 6.1, 8.1, 9 (AC-35) |
| Collection names | Collections can be renamed, and names are unique for each user, ignoring capital letters and extra spaces. | CERT-02 | 2.5, 3 (FR-48), 3.2, 6.1, 6.2, 8.1, 9 (AC-37) |
| Deletion and Career Profile | Confirmed Career Profile details stay when a certificate is deleted, and the user is told first. | CERT-03 | 2.5, 3 (FR-49), 3.2, 4.1, 6.2, 8.1, 9 (AC-38) |
| Extraction updates | Confirmed details can update the certificate, without silently replacing manual entries. | CERT-04 | 2.5, 3 (FR-50), 3.2, 8.1, 9 (AC-39) |
| Duplicate uploads | Exact duplicates among the user's own files are detected with SHA-256. The user is warned and can continue. | CERT-05 | 2.5, 3 (FR-51), 3.2, 6.1, 6.2, 8.1, 9 (AC-40), 10 |
| Academic period | Academic year and semester are independently optional and chosen from predefined options, with Semester 1 to Semester 8. | CERT-06 | 3 (FR-29), 3.2, 4.1, 9 (AC-36) |
| Deletion confirmation | Certificates and collections are deleted only after confirmation. | CERT-07 | 2.5, 3 (FR-52), 4.1, 8.1, 9 (AC-41) |
| ZIP downloads | No incomplete ZIP is delivered, and files that share a name get unique names inside it. | CERT-08, CERT-09 | 3 (FR-53), 3.2, 8.1, 9 (AC-42, AC-43) |
| Conditional priority | Clarified that FR-08 is Must only if FR-07 is implemented, and listed it separately from the Should scope. No priority changed. | – | 3, 8.1 |
| Filters | The available certificate filters are now named. | CERT-10 | 2.5, 3 (FR-54), 8.1, 9 (AC-44) |

### Changes from Version 1.3 to 1.4

No requirement was removed and no existing priority changed. All new requirements have Must priority; FR-59, FR-60 and FR-62 are conditional (Section 8.1.3). The decision IDs come from the Career Profile user flow.

| Topic | Change | Decision | Sections affected |
|---|---|---|---|
| Fields | Defined the fields of the profile and each record type. Removed "profile preferences", which was never defined. | PROF-01 | 3 (FR-55), 3.4, 6.1, 8.1, 9 (AC-45) |
| Completeness | Defined when a profile is complete. | PROF-02 | 3 (FR-56), 8.1, 9 (AC-46) |
| Similar records | Defined what counts as similar and what the user can do. Nothing is silently overwritten. | PROF-03, PROF-04 | 2.5, 3 (FR-57, FR-58), 3.4, 4.1, 8.1, 9 (AC-48, AC-49) |
| Certificate details | The user chooses the record type. Any suggestion can be changed. | PROF-05 | 2.5, 3 (FR-59), 4.1, 8.1, 9 (AC-50) |
| Record source | Records store their source type and survive deletion of the source. Typed information counts as user-confirmed. | PROF-06, PROF-07 | 3 (FR-61), 3.4, 6.1, 6.2, 8.1, 9 (AC-52), 10 |
| Education | Education is stored as separate records. Version 1.3 listed it as part of the CareerProfile, which conflicted with FR-05. | PROF-08 | 3 (FR-04, FR-05), 6.1, 6.2, 8.1, 9 (AC-47), 10 |
| Internships | An internship is a subtype of experience. | PROF-09 | 3 (FR-05), 3.4, 6.1 |
| Contact email | Separate from the login email, and initially filled in from it. | PROF-10 | 3 (FR-63), 6.1, 8.1, 9 (AC-54) |
| Independence | Imported information and its source do not affect each other after confirmation. | PROF-11 | 3 (FR-62), 3.4, 8.1, 9 (AC-53) |
| Unconfirmed resume details | Kept with the resume until confirmed or the resume is deleted. | PROF-12 | 2.5, 3 (FR-64), 6.1, 8.1, 9 (AC-55) |
| Deleting records | Career records are deleted only after confirmation. | PROF-13 | 2.5, 3 (FR-52), 3.4, 8.1, 9 (AC-57) |
| Dates | End dates cannot be before start dates. | PROF-14 | 3 (FR-65), 8.1, 9 (AC-56) |
| Edited and replaced records | Editing keeps the source type; replacing uses that of the new information. | PROF-17 (OD-11) | 3 (FR-61), 3.4, 9 (AC-52) |
| Achievements without an issuer | Two achievements with the same title are similar if one or both have no issuer. | PROF-18 (OD-12) | 3.4, 9 (AC-49) |
| Import review | Imported details are validated like typed ones and are unselected by default. | PROF-15, PROF-16 | 3 (FR-60), 4.1, 8.1, 9 (AC-51) |
| Extraction features | Clarified that certificate extraction, resume text extraction and saving resume details are separate. No priority changed. | – | 3.1, 3.4 |
| Table layout | Removed a blank line that split the requirements table after FR-32. | – | 3 |

### Changes from Version 1.4 to 1.5

No requirement was removed and no existing priority changed. All new requirements have Must priority, because the Resume Studio decisions define the approved MVP workflow. The decision IDs come from the Resume Studio user flow.

| Topic | Change | Decision | Sections affected |
|---|---|---|---|
| Confirming a resume | A resume must be confirmed before tailoring. Confirming creates no version and adds nothing to the Career Profile. | RES-01, RES-02, RES-04 | 2.5, 3 (FR-14, FR-15, FR-64, FR-73), 3.1, 3.5, 4.1, 6.1, 6.2, 8.1, 9 (AC-05, AC-55, AC-67), 10 |
| Automatic extraction | Local extraction starts after upload. The rule that AI extraction is a separate action now names certificates only. | RES-03 | 2.5, 3 (FR-14), 3.5, 4.1, 4.2, 9 (AC-61), 10 |
| Manual entry | Users can type content into the resume if it cannot be read. Scanned resumes are not promised. | RES-05, RES-15 | 3 (FR-69), 3.5, 4.2, 4.4, 7.1, 8.1, 9 (AC-64) |
| Sections | Named seven supported sections, plus "Other" for everything else. | RES-06 | 3 (FR-14), 3.5, 9 (AC-65) |
| Minimum content | One section with content is enough to confirm. Gaps only give a warning. | RES-07, RES-23 | 3 (FR-74), 8.1, 9 (AC-68) |
| Raw text | Kept separately from corrections until the resume is deleted. | RES-08 | 3 (FR-68), 5 (NFR-03), 6.1, 6.2, 8.1, 9 (AC-65), 10 |
| Drafts | Incomplete corrections are saved automatically. | RES-09 | 3 (FR-72), 6.1, 8.1, 9 (AC-66), 10 |
| Reading again | Creates a separate draft that the user compares section by section. | RES-10, RES-22 | 2.5, 3 (FR-76), 3.5, 4.1, 6.1, 6.2, 8.1, 9 (AC-70) |
| Duplicate resumes | Duplicate detection now also covers resumes. | RES-11 | 2.5, 3 (FR-51), 3.5, 6.1, 6.2, 8.1, 9 (AC-59) |
| Separate entries | A newer resume never replaces another automatically. | RES-12 | 3 (FR-67), 8.1, 9 (AC-60) |
| Title and target role | The title is mandatory and filled in from the file name. The target role is optional. | RES-13 | 2.5, 3 (FR-66), 3.5, 6.1, 8.1, 9 (AC-58) |
| Original file | Users can preview and download it. | RES-14 | 3 (FR-77), 4.3, 8.1, 9 (AC-71) |
| External AI consent | Consent is needed for each resume and covers only section organization. Users who decline can organize by hand. | RES-16, RES-19, RES-20 | 2.4, 2.5, 3 (FR-14, FR-70, FR-71), 3.5, 4.1, 4.2, 5 (NFR-02), 6.1, 8.1, 9 (AC-61 to AC-63), 10 |
| Changes after confirming | A content change removes the confirmation. Earlier confirmed content cannot be restored in the MVP. | RES-17, RES-24 | 2.5, 3 (FR-75), 3.5, 6.3, 8.1, 9 (AC-69) |
| Deleting a resume | Requires confirmation. Saved versions, linked applications and confirmed profile records stay. | RES-18, RES-21 | 2.5, 3 (FR-52, FR-78), 6.1, 6.2, 6.3, 8.1, 9 (AC-72) |
| Order of confirmations | Resume details can be saved to the Career Profile without confirming the resume first. The user still reviews, selects and confirms those details. | RES-25 (OD-13) | 2.5, 3 (FR-32), 3.5, 9 (AC-75) |
| Reusing and withdrawing consent | Consent is reused when the same resume is read again for the same purpose, and can be withdrawn at any time. Results already generated stay. | RES-26 (OD-14) | 2.5, 3 (FR-70), 3.5, 4.1, 6.1, 8.1, 9 (AC-73) |
| Draft from reading again | Deleted after the user finishes comparing, and kept if they leave partway. | RES-27 (OD-15) | 2.5, 3 (FR-76), 3.5, 6.1, 9 (AC-74) |
| File check | FR-13 now says that the user is told what is allowed. The limits stay open (OD-05). | – | 3 (FR-13) |

### Changes from Version 1.5 to 1.6

No requirement was removed and no existing priority changed. All 11 new requirements have Must priority. The decision IDs come from the Job Description Analysis user flow. This version has 89 functional requirements (83 Must, 5 Should and 1 Later), 12 non-functional requirements and 89 acceptance criteria.

| Topic | Change | Decision | Sections affected |
|---|---|---|---|
| Analysis and saving | A job description can be analyzed without saving it, or saved with or without an application. A role or title and the text are required; the company is optional. | JD-01, JD-14 | 2.5, 3 (FR-10, FR-79), 6.1, 8.1, 9 (AC-76, AC-77) |
| Reopening and re-analysis | Previous results are shown without a new analysis. A successful full analysis replaces them. Keyword-only results replace only older keyword-only results. | JD-02, JD-13, JD-18 | 2.5, 3 (FR-80), 3.6, 4.1, 6.2, 8.1, 9 (AC-78, AC-79) |
| Matching | All career records are compared using keywords and semantic matching, by category. Every match names a supporting record. | JD-03, JD-04 | 2.4, 2.5, 3 (FR-12, FR-83), 3.6, 4.2, 6.1, 6.2, 8.1, 9 (AC-80, AC-81), 10 |
| Match percentage | An estimate in which required items count more than preferred ones. Requirements a profile cannot show are listed separately and not counted. | JD-05, JD-09 | 2.4, 3 (FR-11, FR-84), 3.6, 4.1, 6.1, 8.1, 9 (AC-82), 10 |
| Missing requirements | Listed as not found in the profile, with a suggestion to add only genuine ones. Learning recommendations are out of scope. | JD-06 | 3 (FR-85), 3.6, 8.1, 8.3, 9 (AC-83), 10 |
| AI consent | Asked once for job analysis and can be withdrawn. Only information necessary for the analysis is sent. | JD-07 | 2.4, 2.5, 3 (FR-81), 3.6, 4.1, 4.2, 5 (NFR-02), 6.1, 8.1, 9 (AC-84) |
| Without external AI | Keyword matches are shown, labelled as incomplete and without a percentage. | JD-08 | 2.5, 3 (FR-11, FR-82), 3.6, 4.1, 4.4, 6.1, 8.1, 9 (AC-85), 10 |
| Correcting matches | Not available in the MVP. | JD-10 | 3.6, 8.3 |
| No career records | The job requirements are shown without a percentage. | JD-11 | 3 (FR-86), 3.6, 8.1, 9 (AC-86) |
| Outdated results | The analysis date is shown, and the user is told if the profile or text has changed. Deleted evidence is marked. | JD-12, JD-14 | 3 (FR-87), 3.6, 4.1, 6.2, 8.1, 9 (AC-87) |
| Unsaved results | The user is warned before leaving them. | JD-15 | 3 (FR-88), 4.1, 8.1, 9 (AC-88) |
| Text length | A job description must be within length limits, which are still to be set (OD-16). | JD-16 | 3 (FR-10) |
| Deleting a job description | Requires confirmation. Applications and resume versions stay, without the link. | JD-17 | 2.5, 3 (FR-52, FR-89), 6.1, 6.2, 8.1, 9 (AC-89) |
| Application link | Added the link between applications and job descriptions that FR-10 already needed. | – | 6.1, 6.2 |
| Private data | AC-11 now names job descriptions. | – | 9 (AC-11) |
| Module name | "Job Analyzer" is now "Job Description Analyzer" everywhere. | – | 4.1 |

---

## Appendix B – Open Decisions

These points are not settled by this version. Each should be decided before the related feature is designed. OD-01 to OD-04 were resolved in Version 1.1, OD-08 in Version 1.2, OD-09 and OD-10 in Version 1.3, OD-11 and OD-12 in Version 1.4, and OD-13 to OD-15 in Version 1.5.

| ID | Question | Related requirements |
|---|---|---|
| OD-05 | What are the supported file types, file-size limits and ZIP download limits? | FR-06, FR-13, FR-31 |
| OD-06 | What retention and backup policy applies after a user deletes a file? | FR-27 |
| OD-07 | How long do verification and reset links last, what are the password rules, and what are the limits on repeated attempts? | FR-33, FR-36, FR-37, FR-41, FR-45 |
| OD-16 | What are the shortest and longest job descriptions accepted? OD-05 covers uploaded files only. | FR-10 |

**Deferred to a later design stage**

| Topic | When it will be decided |
|---|---|
| Consent for AI processing during tailoring, including how it relates to consent withdrawn under FR-70. FR-70 does not cover tailoring. | Design of the tailoring workflow |
| How to preview DOCX files, which browsers cannot display on their own (FR-77). | Architecture design |
| The exact way to calculate the match percentage (FR-84). | Technical design |
| How much of the job summary and missing requirements can be shown without external AI (FR-82). | Technical design |

---

Document status: SRS Version 1.6 – current baseline for MVP planning. Any changes to scope or requirements should be recorded as updates to this document. Detailed UI wireframes, database schema, API specifications, security design and test cases will be produced in subsequent project phases.
