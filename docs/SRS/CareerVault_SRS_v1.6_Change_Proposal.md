# SRS Change Proposal – Job Description Analysis

| Field | Details |
|---|---|
| Status | Proposal for review. The decisions and priorities are approved, but nothing here is a requirement until it is added to the SRS |
| Applies to | [SRS v1.5](CareerVault_SRS_v1.5.md), which has not been changed |
| Suggested version | 1.6 |
| Source | Decisions JD-01 to JD-18 in [User Flow 05 – Job Description Analysis](../System-Design/User-Flows/05-Job-Description-Analysis.md) |

This document lists every SRS change needed for the approved Job Description Analysis decisions. The suggested IDs continue from the last ones in SRS v1.5: FR-78, AC-75 and OD-15.

## 1. Summary

| Type | Changes |
|---|---|
| Functional requirements to reword | FR-10, FR-11, FR-12, FR-52 |
| New functional requirements | FR-79 to FR-89 |
| Acceptance criteria to reword | AC-11 |
| New acceptance criteria | AC-76 to AC-89 |
| Non-functional requirements to reword | NFR-02 |
| New open decision | OD-16 (text length limits) |
| Data model | JobDescription extended, two entities added, links added to Application and ResumeVersion |
| Other sections | 2.4, 2.5, 3.6 (new), 4.1, 4.2, 4.4, 6.1, 6.2, 8.1, 8.3, 10 and both appendices |

**Priorities:** All 11 new requirements are Must, as approved. The totals become 83 Must, 5 Should and 1 Later.

## 2. Existing functional requirements to reword

| ID | Current text | Suggested text | Decisions |
|---|---|---|---|
| FR-10 | The system shall allow users to paste or enter a job description and optionally save it with an application. | The system shall allow users to paste or enter a job description and analyze it without saving it. Users may optionally save it for future reference, with or without an application. If the text is empty or outside the length limits, the system shall explain what is allowed. | JD-01, JD-16 |
| FR-11 | The system shall identify relevant role details, skills, qualifications and keywords from an entered job description. | The system shall identify relevant role details, skills, qualifications and keywords from an entered job description, and distinguish required items from preferred ones where the text allows. When external AI is not used, FR-82 applies. | JD-08, JD-09 |
| FR-12 | The system shall compare extracted job requirements with the user's saved career information and identify relevant matches and gaps. | The system shall compare extracted job requirements with all of the user's career records: skills, education, projects, experience (including internships) and achievements. It shall combine exact keyword matching with AI-based semantic matching, and show the matches separately for each of these categories. | JD-03, JD-04 |
| FR-52 | The system shall ask the user to confirm before deleting a certificate, a collection, a career record or an uploaded resume. | The system shall ask the user to confirm before deleting a certificate, a collection, a career record, an uploaded resume or a saved job description. | JD-17 |

FR-24, FR-25 and FR-27 need no change. FR-27 already lets users delete their own records.

## 3. New functional requirements

| ID | Feature | Suggested requirement | Priority | Decisions |
|---|---|---|---|---|
| FR-79 | Saving a job description | The system shall require a role or title and the job description text to save a job description. The company name shall be optional. The system shall fill in the role from the analysis when available and allow the user to change it. Users shall be able to save a job description before or after analyzing it, and to edit its details and text later. | Must | JD-01, JD-14 |
| FR-80 | Saved results and re-analysis | When a user opens a saved job description, the system shall show its previous analysis results and shall not run a new analysis automatically. It shall provide a Re-analyze button. A new full analysis shall replace the previous results only after it succeeds. Keyword-only results (FR-82) shall replace the previous results only if those were also keyword-only, and shall never replace a full AI-assisted analysis. | Must | JD-02, JD-13, JD-18 |
| FR-81 | Consent for AI job analysis | Before first using an external AI service for job analysis, the system shall explain what information will be sent and why, and obtain the user's explicit consent. This consent shall cover job analysis only and shall not be requested again for each job description. The user shall be able to withdraw it at any time, which shall prevent future external AI processing for job analysis. The system shall send only the information necessary for the analysis, and shall exclude unnecessary personal and contact details. | Must | JD-07 |
| FR-82 | Matching without external AI | If the user has not consented or the AI service is unavailable, the system shall show exact keyword matches only. It shall label these results as incomplete and shall not show an overall percentage. | Must | JD-08 |
| FR-83 | Match evidence | The system shall identify the career records that support each match and let the user open them. It shall not show a requirement as matched unless at least one of the user's own career records supports it. | Must | JD-04 |
| FR-84 | Overall match percentage | The system shall show an indicative overall match percentage with the category results. Required items shall count more than preferred ones. Requirements that career records cannot show, such as location or a work permit, shall be listed separately and shall not be counted. The system shall state that the percentage is an estimate and not a guarantee of suitability or selection. | Must | JD-05, JD-09 |
| FR-85 | Missing requirements | The system shall list requirements that no career record supports as not found in the profile. It shall suggest adding them only if the user genuinely has the knowledge or experience, and shall never add them automatically. | Must | JD-06 |
| FR-86 | Analysis without career records | If the user has no career records, the system shall show the job requirements without a percentage and offer a way to add career information. | Must | JD-11 |
| FR-87 | Out-of-date results | The system shall show the date of saved analysis results. If the Career Profile or the job description text has changed since then, it shall tell the user and suggest re-analyzing. It shall mark evidence from deleted career records as no longer available. | Must | JD-12, JD-14 |
| FR-88 | Unsaved results warning | The system shall warn the user before they leave analysis results that have not been saved. | Must | JD-15 |
| FR-89 | What is kept after job description deletion | Deleting a saved job description shall delete its text, details and analysis results. It shall not delete applications or resume versions linked to it, and shall remove only their link to it. The system shall explain this before the user confirms the deletion. | Must | JD-17 |

JD-10 needs no functional requirement, because it says that a feature is not included. It is covered in Section 7 of this proposal.

## 4. Acceptance criteria

### Reword

| ID | Suggested text | Reason |
|---|---|---|
| AC-11 | One user cannot access another user's private profile, certificates, resumes, job descriptions or applications. | Job descriptions were not named. |

### New

| ID | Suggested acceptance condition | Requirements |
|---|---|---|
| AC-76 | A user can analyze a job description without saving it, and it does not appear among their saved job descriptions afterwards. | FR-10 |
| AC-77 | A user can save a job description before or after analyzing it. It cannot be saved without a role or title and the text, and can be saved without a company. | FR-79 |
| AC-78 | Opening a saved job description shows its previous results without running a new analysis. A new analysis runs only when the user selects Re-analyze. | FR-80 |
| AC-79 | If re-analysis fails, the previous results are unchanged. If a full analysis succeeds, its results replace them. Keyword-only results replace previous keyword-only results, but never a full AI-assisted analysis. | FR-80 |
| AC-80 | Matches are shown separately for skills, education, projects, experience (including internships) and achievements. Each match names at least one of the user's own career records, which the user can open. | FR-12, FR-83 |
| AC-81 | A requirement that no career record supports is never shown as matched, even if the AI service suggests a match. | FR-83 |
| AC-82 | The overall percentage is shown with a statement that it is an estimate and not a guarantee. With everything else equal, missing a required item lowers it more than missing a preferred one. Items such as location are listed separately and do not change it. | FR-84 |
| AC-83 | Requirements not found in the profile are listed, with a suggestion to add them only if the user genuinely has them. Nothing is added to the Career Profile automatically. | FR-85 |
| AC-84 | Before a user consents, nothing is sent to an external AI service for job analysis. The user is asked once, sees what will be sent and why, and can withdraw later. After withdrawal, nothing more is sent. Only information necessary for the analysis is sent, without unnecessary personal and contact details from the profile, such as phone number and email address. | FR-81 |
| AC-85 | If the user has not consented or AI is unavailable, keyword matches are shown, labelled as incomplete, without a percentage. | FR-82 |
| AC-86 | A user with no career records sees the job requirements without a percentage, and a way to add career information. | FR-86 |
| AC-87 | Saved results show their analysis date. After the profile or the job description text changes, the user is told that the results may be out of date, and the results themselves do not change. Evidence from a deleted record is marked as no longer available. | FR-87 |
| AC-88 | A user who tries to leave unsaved analysis results is warned and can stay on the page. | FR-88 |
| AC-89 | Deleting a saved job description requires confirmation, after the user is told what will be deleted and kept. If the user cancels, nothing changes. After deletion, linked applications and resume versions still open, without the link. | FR-52, FR-89 |

AC-80 and AC-83 also close a gap that already existed: FR-12 is a Must, but no acceptance criterion in SRS v1.5 tests it.

## 5. Non-functional requirements

| ID | Suggested change | Decisions |
|---|---|---|
| NFR-02 | Add at the end: "It shall not send job descriptions or career records to an external AI service for job analysis without the consent required by FR-81, and shall send only the information necessary for the analysis." | JD-07 |

No other non-functional requirement needs to change. NFR-04 (no lost changes), NFR-06 (progress) and NFR-11 (AI results labelled as suggestions) already cover this feature.

## 6. Data model

These are suggestions for the high-level model in SRS Sections 6.1 and 6.2. The detailed schema will be designed later.

| Entity | Current | Suggested |
|---|---|---|
| JobDescription | Owner, company, role, source text and extracted requirements. | Owner, role or title, company (optional), source text and created/updated dates. |
| JobAnalysis (new) | – | Job description, analysis date, type (full or keyword-only), role details, requirements (each marked as required, preferred or not shown by career records), and overall percentage (full results only). |
| RequirementMatch (new) | – | Requirement, category, match type (exact or semantic) and reference to the supporting career record (if it still exists). |
| User | Account details. | Add consent for AI job analysis, including whether it was withdrawn. |
| Application | Company, role, application date, status, notes and linked resume version. | Add an optional job description reference. |

**Relationships to add**

- A saved job description has at most one JobAnalysis, because new results replace the previous ones when FR-80 allows it. Its type (full or keyword-only) decides whether they may.
- One JobAnalysis has many requirements, and one requirement may be supported by several career records of different types.
- A match may reference only career records with the same owner as the job description. Deleting a career record keeps the match but marks its evidence as no longer available.
- An application may reference one job description. Deleting the job description removes the reference but keeps the application.
- A resume version may reference one job description. Deleting the job description removes the reference but keeps the version.
- An analysis that is not saved is not stored as a JobDescription or JobAnalysis.

## 7. Workflows, interfaces and scope

| SRS section | Suggested change | Decisions |
|---|---|---|
| 2.4 Constraints | Add: "A match with a job requirement must be supported by a career record. A match percentage is an estimate and must not be presented as a guarantee." | JD-04, JD-05 |
| 2.5 Workflows | Add "Analyze a job description": Enter text → agree to external AI or continue with keywords only → review matches, evidence, percentage and missing requirements → optionally save. | JD-01, JD-03 to JD-08 |
| 2.5 Workflows | Add "Reopen a job description": Open → see previous results and their date → optionally re-analyze → new results replace the old ones if successful, except that keyword-only results never replace full ones. | JD-02, JD-12, JD-13, JD-18 |
| 2.5 Workflows | Add "Delete a job description": Select delete → read what is removed and kept → confirm. | JD-17 |
| 3.6 (new) | Add "Job Description Analysis Rules" with the category table, the wording rules for missing requirements, the consent rules and a link to flow 05. | All |
| 4.1 User interface | Rename "Job Analyzer" to "Job Description Analyzer". Add the Re-analyze button, the estimate notice, the incomplete label, the consent notice and withdrawal, and the unsaved results warning. | JD-02, JD-05, JD-07, JD-08, JD-15 |
| 4.2 Software interfaces | Add to the AI service: comparing job requirements with career records, only with the consent in FR-81. | JD-04, JD-07 |
| 4.4 Service failure | Add: "If the AI service is unavailable during job analysis, the system shall fall back to keyword matching (FR-82)." | JD-08 |
| 8.1.1 MVP scope (Must) | Extend the Job analysis row to FR-79 to FR-89, and add FR-52. | All |
| 8.3 Out of scope | Add learning recommendations for missing requirements, and correcting individual match results. | JD-06, JD-10 |
| 10 Glossary | Add requirement, semantic match, evidence, missing requirement, match percentage and keyword-only results. | JD-03 to JD-08 |
| Appendix A | Add Version 1.6 and its list of changes. | All |
| Appendix B | Add OD-16: "What are the shortest and longest job descriptions accepted?" Related to FR-10. Keep it separate from OD-05, which covers uploaded files. | JD-16 |

## 8. Conflicts and gaps in SRS v1.5

| # | Conflict or gap | Suggested solution |
|---|---|---|
| 1 | FR-10 allows saving only "with an application". JD-01 also allows saving for future reference. | Reword FR-10. |
| 2 | FR-11 and AC-04 expect a full summary of the job requirements. With keywords only (JD-08), the summary may be limited. | Reword FR-11 to refer to FR-82. AC-04 can stay, because it describes the normal case. Decide during technical design what can be shown without AI. |
| 3 | FR-70 asks for consent for each resume. JD-07 asks once for all job analysis. | Keep both. They cover different information and purposes, and neither replaces the other. |
| 4 | NFR-02 names only uploaded resume text. | Extend NFR-02. |
| 5 | FR-10 lets a job description be saved with an application, but the data model has no link between them. | Add an optional reference to Application. |
| 6 | Sections 2.4 and 8.3 say that ATS scores are never guaranteed. A percentage could be mistaken for one. | FR-84 requires the estimate notice. Never call the percentage an ATS score. |
| 7 | Section 2.1 says "Job Description Analyzer", but Section 4.1 says "Job Analyzer". | Use "Job Description Analyzer" in both. |
| 8 | FR-12 has no acceptance criterion. | Add AC-80 and AC-83. |

## 9. Traceability

| Decision | Proposed requirements | Acceptance criteria | Other sections |
|---|---|---|---|
| JD-01 | FR-10, FR-79 | AC-76, AC-77 | 2.5 |
| JD-02 | FR-80 | AC-78 | 2.5, 4.1 |
| JD-03 | FR-12 | AC-80 | 2.5, 3.6 |
| JD-04 | FR-12, FR-83 | AC-80, AC-81 | 2.4, 4.2, 6.1 |
| JD-05 | FR-84 | AC-82 | 2.4, 4.1 |
| JD-06 | FR-85 | AC-83 | 3.6, 8.3 |
| JD-07 | FR-81 | AC-84 | NFR-02, 4.1, 4.2, 6.1 |
| JD-08 | FR-11, FR-82 | AC-85 | 4.1, 4.4, 6.1 |
| JD-09 | FR-11, FR-84 | AC-82 | 6.1 |
| JD-10 | None | None | 8.3 |
| JD-11 | FR-86 | AC-86 | 3.6 |
| JD-12 | FR-87 | AC-87 | 2.5, 6.2 |
| JD-13 | FR-80 | AC-79 | 2.5, 6.2 |
| JD-14 | FR-79, FR-87 | AC-77, AC-87 | 6.1 |
| JD-15 | FR-88 | AC-88 | 4.1 |
| JD-16 | FR-10 | None until the limits are set | Appendix B (OD-16) |
| JD-17 | FR-52, FR-89 | AC-89 | 2.5, 6.2 |
| JD-18 | FR-80 | AC-79 | 2.5, 6.1, 6.2 |

## 10. Before SRS v1.6

No product decision is outstanding for this proposal. These points are left for technical design:

- The text length limits (OD-16).
- The exact percentage calculation (FR-84).
- How much of the job summary and missing requirements can be shown without external AI (FR-82).
