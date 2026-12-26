# CareerVault – Project Instructions

## 1. Project Overview

CareerVault is an AI-assisted career management and resume optimization platform designed primarily for college students, recent graduates and entry-level job seekers.

The platform helps users:
- Store and organize professional certificates and documents.
- Maintain a centralized career profile.
- Analyze job descriptions.
- Tailor existing resumes.
- Generate new resumes using stored career information.
- Generate multiple resume versions for different opportunities.
- Export resumes as PDF and LaTeX source code (DOCX export is planned for a later release).
- Track internship and job applications.

The initial product targets individual users. The architecture should allow potential future expansion to colleges and placement cells.

Major modules, named as in the SRS:

- Authentication and profile
- Career Vault (certificates, skills, education, projects, experience and achievements)
- Job Description Analyzer
- Resume Studio
- Resume export
- Application Tracker
- Dashboard

See Section 14 for what is in the MVP and what comes later.

## 2. Development Philosophy

This project is being developed as a learning-oriented software engineering project.

The developer must understand the implementation rather than simply receive generated code.

Follow these principles:

1. Work on one feature at a time.
2. Never generate the entire application in one request.
3. Explain the technical concepts before implementing unfamiliar functionality.
4. Explain why a particular implementation approach is selected.
5. Prefer simple, maintainable solutions over unnecessary complexity.
6. Do not introduce new dependencies without explaining their purpose.
7. Encourage the developer to understand and review the code.
8. Do not silently replace working implementations.
9. Identify potential edge cases before implementing important features.
10. Ask for clarification when requirements are ambiguous.

## 3. Existing Project Documentation

Before implementing any feature, inspect relevant project documentation.

Important documents will be maintained under:

- docs/SRS/
- docs/System-Design/User-Flows/
- docs/architecture/
- docs/database/
- docs/development-log/
- docs/Testing/ (test cases with results, and technical challenges; update both when a feature is finished)

SRS Version 1.6 (docs/SRS/CareerVault_SRS_v1.6.md) is the current requirements baseline. It holds the full requirements, acceptance criteria and open decisions. This file only summarizes it; if the two disagree, follow the SRS and report the difference.

SRS Version 1.5 (docs/SRS/CareerVault_SRS_v1.5.md) is the previous baseline. Versions 1.4 (docs/SRS/CareerVault_SRS_v1.4.md), 1.3 (docs/SRS/CareerVault_SRS_v1.3.md), 1.2 (docs/SRS/CareerVault_SRS_v1.2.md), 1.1 (docs/SRS/CareerVault_SRS_v1.1.md) and 1.0 (docs/SRS/CareerVault_Finalized_SRS_v1.0.pdf) are archived. Do not modify any of them.

If implementation requires changing an established requirement, explain the reason and request approval before changing the scope. Record approved changes in the SRS.

Do not assume an answer to anything listed under Open Decisions in the SRS. Ask the developer.

## 4. Technology Stack

Approved:

- Frontend: Next.js (App Router)
- Programming language: TypeScript
- Styling: Tailwind CSS
- Database: PostgreSQL, hosted by Neon
- ORM: Prisma 7 (Better Auth does not support Prisma 8 yet)
- Authentication: Better Auth (built; Google sign-in pending)
- Email delivery: Resend, called through its HTTP API
- File storage: private S3-compatible storage behind a provider-independent interface, starting with Backblaze B2 (built). B2 keeps old file versions, so always delete files through this interface, which removes every version
- ZIP file creation: our own code in src/lib/zip.ts, without a dependency (built)
- AI integration: Claude API, for future AI features

Proposed, not yet approved:

- Deployment: Vercel

Not yet proposed, to be decided during architecture design:

- OCR and document parsing
- PDF generation

Do not treat a proposed choice as approved. Discuss and confirm it with the developer before introducing the relevant dependencies. Record the confirmed choices and versions in README.md.

## 5. Feature Development Workflow

For every feature, follow this sequence:

1. Understand the requirement.
2. Explain the relevant technical concepts.
3. Discuss the proposed implementation.
4. Identify affected files and components.
5. Implement the smallest working increment.
6. Explain important code and decisions.
7. Run appropriate tests.
8. Review errors and edge cases.
9. Update relevant documentation.
10. Prepare a meaningful Git commit.

Do not proceed to another major feature until the current feature has been tested and reviewed.

## 6. Git and GitHub Rules

- Use meaningful branch names.
- Keep the main branch stable.
- Create feature branches for significant functionality.
- Use descriptive commit messages.
- Never commit API keys, passwords, tokens or private certificates.
- Review changes before committing.
- Do not force-push or rewrite Git history without explicit permission.
- Update documentation when significant technical decisions change.

Suggested commit prefixes:

- feat:
- fix:
- docs:
- refactor:
- test:
- chore:

## 7. Code Quality

- Use TypeScript consistently.
- Prefer reusable and modular components.
- Follow clear naming conventions.
- Avoid unnecessary code duplication.
- Handle errors explicitly.
- Validate user inputs.
- Write tests for important business logic.
- Follow secure coding practices.
- Keep components and functions focused on clear responsibilities.

Security, privacy and reliability requirements:

- Require authentication and check ownership on every access to private records and files.
- Never let one user access another user's data.
- Never make user documents public by default or expose public file paths.
- Show clear errors when an AI, OCR or file service fails, and allow retry or manual entry where practical.
- Show progress for long-running actions.
- Build responsive, accessible interfaces.

## 8. AI Integration Rules

CareerVault must never invent a user's qualifications, skills, work experience or achievements.

AI-generated information must be based on user-provided or verified career information.

Certificate uploads must not automatically trigger AI extraction.

AI extraction from certificates is optional and must occur only when the user explicitly requests it.

Extracted information must remain distinguishable from user-verified information.

Information extracted from certificates or uploaded resumes must be reviewed and confirmed by the user before being added to their Career Profile. Nothing may enter the verified Career Profile automatically. Section 15 has the detailed rules.

Extracted details may update a certificate's own details only for the fields the user confirms. Never silently overwrite manually entered information.

Before using an external AI service to organize an uploaded resume into sections, explain what will be sent and why, and get the user's explicit consent. Section 16 has the detailed rules.

Job description analysis needs its own explicit consent before external AI is used. Section 17 has the detailed rules.

If AI processing fails, never mark incomplete or unverified output as verified.

AI-generated suggestions must be identifiable as suggestions.

Users must be able to review generated resume content before exporting it.

## 9. Certificate Vault Rules

The Certificate Vault is the certificate part of the Career Vault. It is primarily a document storage and retrieval system.

All of the following are required for the MVP. Users must be able to:
- Upload certificates and enter their metadata manually. Title and category are mandatory; issuer and issue date are optional.
- Categorize certificates from this predefined list: Course, Workshop, Internship, Competition, Achievement, Conference, Volunteering and Other.
- Organize them by academic year and semester (predefined options, with Semester 1 to Semester 8; each field is optional independently of the other).
- Create, rename and delete custom collections.
- Search certificates and filter them by category, academic year, semester and collection.
- View and delete certificates.
- Download individual certificates.
- Download multiple selected certificates as a ZIP.

Collection rules:

- A certificate can belong to multiple collections (many-to-many relationship).
- Deleting a collection must never delete its certificates or affect their other collections.
- Collection names are unique per user, not globally. Compare them without regard to capital letters, leading or trailing spaces, or repeated spaces.

Upload, deletion and ZIP rules:

- Accept PDF, JPG, JPEG and PNG files up to 4 MB each. Check the type and size on the server and never trust the MIME type sent by the browser. The limits are set in src/config/certificate-files.ts.
- Detect exact duplicate files with SHA-256, only among the same user's certificates. Warn the user and let them continue or cancel; never reject automatically.
- Ask for confirmation before deleting a certificate or collection.
- Deleting a certificate must not delete details already confirmed in the Career Profile. Explain this before deletion.
- One ZIP holds at most 100 files and 100 MB. This limit is set in the same file.
- Never deliver an incomplete ZIP. Give files that share a name unique names inside the ZIP without changing the originals.

These features must work without AI extraction.

AI-based information extraction is a separate, user-requested action. It is included in the MVP if time permits (see Section 8 for its rules).

Original uploaded files must be preserved independently of extracted metadata. Never alter or replace them; remove them only when the user deletes them.

Downloads must contain the original files and only files the user owns.

## 10. Resume Studio Rules

Resume Studio must support:

1. Tailoring an existing uploaded resume.
2. Generating a completely new resume using Career Vault information.
3. AI-assisted content regeneration.
4. Manual content editing.
5. Multiple saved resume versions.
6. PDF export.
7. LaTeX source-code export.

DOCX export is planned for a later release and is not an MVP priority. Importing an existing resume in PDF or DOCX format is part of the MVP.

Template selection is included in the MVP if time permits.

Users must be able to select relevant career information before generating a resume.

An uploaded resume must be reviewed and confirmed by the user before it can be tailored. Section 16 has the rules for uploading, reading, correcting, confirming and deleting it.

Extracting text from an uploaded resume is required for the MVP, because review and tailoring need it. Do not confuse it with saving the extracted details to the Career Profile, which is optional.

Saving information extracted from an uploaded resume to the Career Profile is included in the MVP if time permits. If it is built, present the extracted details for review and save only those the user selects and confirms. Saving is optional for users and is not required for tailoring.

Never overwrite the original uploaded resume when creating a tailored version.

Each saved version must store a snapshot of its content so that later profile changes do not alter it.

LaTeX output should use controlled templates and produce compilable source code.

## 11. Communication and Learning

When implementing a feature:

- Explain unfamiliar concepts in simple English.
- Explain the purpose of important files.
- Explain how frontend, backend and database components interact.
- Explain API requests and responses.
- Explain database queries and relationships.
- Explain errors and debugging procedures.
- Encourage the developer to test and experiment.

Avoid overwhelming the developer with large amounts of code.

## 12. Current Development Status

The project is in the implementation phase. The foundation, authentication (except Google sign-in) and the Certificate Vault (except AI extraction) are built. The developer chooses the next feature.

Completed:
- Initial SRS Version 1.0 (archived).
- Requirements reconciliation and SRS Version 1.1 (archived).
- Authentication requirements and SRS Version 1.2 (archived).
- Certificate Vault requirements and SRS Version 1.3 (archived).
- Career Profile requirements and SRS Version 1.4 (archived).
- Uploaded resume requirements and SRS Version 1.5 (previous baseline).
- Job Description Analysis requirements and SRS Version 1.6.
- Product scope and target audience definition.
- Initial Career Vault requirements.
- Initial Resume Studio requirements.
- GitHub repository creation.
- Claude Code extension installation.
- Local repository cloning.
- Git remote configuration.
- Next.js application foundation: layout, navigation and placeholder pages.
- Prisma and Neon PostgreSQL setup.
- Database schema and first migration for accounts and the Career Profile, applied to the Neon dev branch only.
- Authentication with Better Auth, except Google sign-in: login pages, protected routes, sessions and logout.
- Certificate Vault tables, applied to the Neon dev branch only.
- Private file storage on Backblaze B2.
- Certificate Vault: upload, list, search, filters, preview, download, editing details, deletion, collections and ZIP download.

Pending:
- Resolve the remaining open decisions in the SRS (resume file types and limits; retention and backup policy; authentication link expiry, password rules and attempt limits; job description length limits).
- Add Google sign-in.
- Implement the core features: Career Profile, Resume Studio, Job Description Analyzer and Application Tracker.
- Extend the database schema for resumes, job descriptions and applications as each feature is built.
- Finalize the remaining user flows (resume tailoring, generation, versions and export; application tracking).
- Finalize system architecture and create the ER diagram.
- Finalize API requirements.
- Create UI/UX wireframes.

## 13. Important Restrictions

The developer has approved moving into implementation. Installing packages and writing code for approved features is allowed, within these limits:

- Implement only features the developer has approved, one at a time (Sections 2 and 5).
- Explain the purpose of a new dependency before installing it.
- Do not change the project architecture or an approved technology without the developer's approval.
- Do not create large amounts of application code at once.

Database:

- Never edit a migration that has been applied. Make every later change in a new migration.
- Show the developer a new migration's SQL and get approval before applying it.
- Apply migrations to the Neon dev branch first. Confirm which branch the connection settings point to before applying anything.
- Do not touch the production database without the developer's explicit approval.
- Do not run prisma migrate reset or prisma db push against Neon, or delete existing data, without the developer's explicit approval.

The overall objective is to build a complete, maintainable and deployable product while ensuring the developer understands the engineering decisions and implementation.

## 14. MVP Scope

This summarizes SRS Section 8. Build Must items first.

Must – required for the MVP:

- Registration and login with email/password or Google, email verification, password reset, logout and private accounts. Follow the authentication rules in SRS Section 3.3 (FR-33 to FR-46).
- Dashboard page after login, with a prompt to complete the Career Profile. Never force profile completion.
- Profile and career records, following the rules in Section 15.
- Certificate Vault features listed in Section 9, except AI extraction.
- Job description input and analysis, including matches and gaps against the user's saved career information. Follow the rules in Section 17.
- Resume import, tailoring, new resume generation, AI regeneration, manual editing and saved versions.
- Uploaded resume review and confirmation, following the rules in Section 16.
- PDF and LaTeX export.
- Application tracking, including linking a saved resume version to an application.
- Deletion of the user's own records and uploaded files.

Should – included in the MVP if time permits:

- AI certificate extraction on user request. If it is built, user review and confirmation is mandatory.
- Saving resume details to the Career Profile. If it is built, user selection and confirmation is mandatory.
- Resume template selection.
- Dashboard summaries.

Later – planned after the MVP:

- DOCX export.
- Other future enhancements listed in SRS Section 8.2, including institutional features.

Out of scope for the MVP:

- Applying to jobs automatically on behalf of users.
- Guaranteeing ATS scores, interviews or job offers.
- A public social network or public certificate directory.
- Full college placement management and recruiter portals.
- AI-generated claims not supported by user-provided information.

The MVP is ready for release only when the acceptance criteria in SRS Section 9 pass.

## 15. Career Profile Rules

This summarizes SRS Section 3.4 and FR-55 to FR-65. The SRS lists the fields and matching rules for each record type.

Structure:

- The profile holds one set of personal and contact details. Education, skills, projects, experience and achievements are separate career records, and a user may have several of each.
- An internship is a subtype of experience, not a separate record type.
- The contact email is separate from the login email. Fill it in from the login email at first; changing it must never affect login.
- A profile is complete when it has a full name, a contact email, at least one education record and at least one skill.

Saving, editing and deleting:

- Apply the same validation to typed and imported information. An end date cannot be before its start date; ongoing records may have no end date.
- Never save the same skill twice. For other similar records, show both and let the user keep the existing one, replace it or keep both. Never overwrite silently. Two achievements with the same title are similar even if one or both have no issuer.
- Ask for confirmation before deleting a career record.

Importing from certificates and resumes:

- Treat manually entered information as user-confirmed. Treat extracted information as unverified until the user confirms it.
- Leave every detail unselected by default when the user reviews an import.
- The user chooses the record type for certificate details. A type may be suggested from the certificate category, but the user must be able to change it. Never map categories to types automatically.
- Store each record's source type (manual, certificate or resume). If the source file is deleted, keep the record and its source type, and remove the reference to the file. Editing a record keeps its source type; replacing it uses the source type of the new information.
- After confirmation, the profile and its source are independent. Changing one must not change the other.
- Keep unconfirmed resume details with the uploaded resume, marked unverified, until the user confirms them or deletes the resume.

## 16. Uploaded Resume Rules

This summarizes SRS Section 3.5, FR-13 to FR-15, FR-51, FR-52, FR-64 and FR-66 to FR-78. It covers an existing resume up to the point where it is ready to tailor.

Uploading:

- Require a title. Fill it in from the file name at first and let the user edit it. The target role is optional.
- Detect exact duplicates with SHA-256, only among the same user's resumes. Warn the user and let them continue or cancel.
- Save every upload as a separate resume. Never replace an existing one automatically.

Reading and organizing:

- Start local text extraction automatically after upload. Local extraction does not use an external AI service.
- Ask for external AI consent separately for each resume. It covers only organizing the text into sections, not tailoring.
- Reuse that consent when the same resume is read again for the same purpose. Let the user withdraw it at any time. Withdrawing stops future external AI processing for that resume but does not delete results already generated.
- If the user declines, show the raw text and let them organize it by hand. They can consent later.
- If the text cannot be read, explain the problem and let the user try again, upload another file or type the content into the resume, not the Career Profile. Do not promise to read scanned resumes.
- Support these sections: Contact Details, Summary, Education, Skills, Projects, Experience and Achievements. Keep everything else under "Other"; never discard it.
- Keep the raw text separate from corrected content until the resume is deleted.

Reviewing and confirming:

- Save incomplete corrections automatically as an unconfirmed draft.
- Confirming means the content accurately represents the user's resume. Save it on the resume itself. Never create a resume version or add anything to the Career Profile as a result.
- Require at least one section with content; content only under "Other" is enough. Missing sections, or content only under "Other", give a warning but do not block confirmation.
- Any content change removes the confirmation. Require the user to confirm again before the next tailoring. Do not offer a way to restore earlier confirmed content in the MVP.
- Reading a resume again creates a separate draft. Let the user compare and replace section by section. Never overwrite corrections or replace the whole resume automatically. Delete that draft once the user finishes comparing; keep it if they leave partway so they can continue.
- Confirming a resume and saving its details to the Career Profile are separate. The resume does not need to be confirmed first, but the user must always review, select and confirm the details being saved. Never import anything automatically.

Original file and deletion:

- Let users preview and download the original file.
- Ask for confirmation before deleting a resume, and explain what is deleted and kept.
- Delete the original file, raw text, corrections, drafts and unconfirmed details. Keep saved resume versions, the applications linked to them and confirmed Career Profile records. Versions must never depend on the original resume or its file.

Not decided yet (ask the developer):

- Consent for AI processing during tailoring, to be decided when that workflow is designed.
- How to preview DOCX files, to be decided during architecture design.

## 17. Job Description Analysis Rules

This summarizes SRS Section 3.6, FR-10 to FR-12, FR-52 and FR-79 to FR-89.

Matching and results:

- Compare job requirements with all career records: skills, education, projects, experience (including internships) and achievements. Show matches separately by category.
- Combine exact keyword matching with AI-based semantic matching. Every match must name a real career record of the user that supports it; otherwise it is not a match.
- Show an overall percentage as an estimate, never as a guarantee or an ATS score. Required items count more than preferred ones. List requirements a profile cannot show, such as location, separately without counting them.
- Show unsupported requirements as "not found in your profile". Suggest adding them only if the user genuinely has them, and never add them automatically. Do not give learning recommendations.
- If the user has no career records, show the job requirements without a percentage and offer to add career information.
- Users cannot correct individual matches in the MVP.

External AI:

- Explain what is sent and why, and get explicit consent once for job analysis. Let the user withdraw it at any time. Send only information necessary for the analysis, and leave out unnecessary personal and contact details. This consent is separate from the uploaded resume consent and does not cover tailoring.
- If the user has not consented or AI is unavailable, show keyword matches only, labelled as incomplete and without a percentage.

Saving, reopening and deleting:

- Saving is optional and can happen before or after analysis. Require a role or title and the text; the company is optional. Warn the user before they leave unsaved results.
- Opening a saved job description shows its previous results and their date. Never re-analyze automatically; provide a Re-analyze button. Replace the previous results only after the new analysis succeeds.
- Keyword-only results may replace saved results only if those were also keyword-only. Never let them overwrite a full AI-assisted analysis.
- Tell the user if the profile or the job text changed after the analysis. Mark deleted evidence as no longer available.
- Confirm before deleting a saved job description. Keep linked applications and resume versions, and remove only their link to it.

Not decided yet (ask the developer):

- The text length limits (OD-16), the percentage calculation, and how much of the job summary can be shown without external AI. All are to be set during technical design.
