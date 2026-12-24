# User Flow 03 – Career Profile

| Field | Details |
|---|---|
| Status | Rules approved; file limits and retention still open (see [Open decisions](#open-decisions)) |
| Requirements baseline | [SRS v1.5](../../SRS/CareerVault_SRS_v1.5.md) |
| Related requirements | FR-03 to FR-05, FR-07, FR-08, FR-12, FR-14 to FR-16, FR-27, FR-32, FR-42, FR-49, FR-50, FR-52, FR-55 to FR-65, FR-69 to FR-71, FR-73, NFR-01 to NFR-04, AC-02, AC-11, AC-12, AC-14, AC-20, AC-29, AC-38, AC-39, AC-45 to AC-57, AC-61 to AC-64, AC-67, AC-73, AC-75 |
| Previous flow | [02 – Certificate Vault](02-Certificate-Vault.md) |
| Next flow | [04 – Resume Studio: Existing Resume](04-Resume-Studio.md) |
| Not covered | Certificate storage, resume tailoring and generation, account settings, and the technical design of AI extraction |

This document shows how a user builds and maintains their Career Profile, by typing information or by importing it from a certificate or resume. Every flow starts with a logged-in user, who can only see and change their own profile.

**Six terms to know**

- The **Career Profile** is the user's verified personal, academic and career information. Job matching and resume generation use it.
- A **career record** is one entry in the profile, such as one project, one skill or one period of education. A user can have many.
- **Extracted information** is what the system read from a certificate or resume. It may contain mistakes, so it starts as unverified and stays outside the Career Profile.
- **Verified information** is information the user has typed or confirmed. It does not mean CareerVault has checked it with a college or employer.
- The **source type** says how a record was added: manual (typed), certificate or resume.
- **Validation** means checking that entered information is usable, for example that required fields are filled in.

## How to read the diagrams

| Colour | Meaning |
|---|---|
| Blue | A page the user sees or something the user does |
| Grey | Something the system does |
| Yellow diamond | A question that decides the next step |
| Red | A problem, with a way to recover |
| Green | Success |
| Purple, dashed | Depends on something not decided yet (see [Open decisions](#open-decisions)) |

## 1. Overview

There are two ways to add information. Typing it is always available. Importing it is optional, and always passes through a user review.

```mermaid
flowchart TD
    Start([User opens<br/>Career Profile]) --> Choose{What does the<br/>user want to do?}

    Choose -->|Update details| Details[Edit personal and<br/>contact details<br/>Diagram 2]
    Choose -->|Add or edit| Record[Add or edit a<br/>career record<br/>Diagram 3]
    Choose -->|Remove| Delete[Delete a<br/>career record<br/>Diagram 4]
    Choose -->|Import| Import[Import from a certificate<br/>or a resume<br/>Diagrams 5 and 6]

    Import --> Review{User reviews<br/>and confirms?}
    Review -->|No| Out([Career Profile<br/>unchanged])

    Details --> Profile([Career Profile<br/>up to date])
    Record --> Profile
    Delete --> Profile
    Review -->|Yes| Profile

    Profile --> Use[Used for job matching<br/>and resumes]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Details,Record,Delete,Import,Out user
    class Use system
    class Choose,Review question
    class Profile success
```

## 2. Edit personal and contact details

Each user has one set of these details. Education is stored as separate records instead (Diagram 3). The contact email starts as the login email, but changing it here never changes how the user logs in. Clearing an optional field and saving removes that detail.

```mermaid
flowchart TD
    Open([User opens<br/>profile details]) --> Edit[Edit personal or<br/>contact details]
    Edit --> Choice{Save changes?}
    Choice -->|Cancel| Same([Details unchanged])
    Choice -->|Save| Check[Check required fields]
    Check --> Valid{Details valid?}
    Valid -->|No| Fix[Show what to fix<br/>and keep typed text]
    Fix --> Edit
    Valid -->|Yes| Save[Save details]
    Save --> Saved{Saved?}
    Saved -->|No| Error[Show an error<br/>and keep typed text]
    Error --> Edit
    Saved -->|Yes| Done([Details updated])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Open,Edit,Same user
    class Check,Save system
    class Choice,Valid,Saved question
    class Fix,Error problem
    class Done success
```

## 3. Add or edit a career record

Education, skills, projects, experience and achievements all follow the same steps. Only the fields on the form differ (see [Fields](#fields)). An internship is an experience record with the subtype "Internship". Information typed here counts as confirmed by the user, and its source type is manual.

```mermaid
flowchart TD
    Start([User opens<br/>career records]) --> Mode{Add or edit?}
    Mode -->|Add| Type[Choose a type:<br/>education, skill, project,<br/>experience or achievement]
    Mode -->|Edit| Pick[Choose an<br/>existing record]
    Type --> Form[Fill in or change<br/>the form]
    Pick --> Form

    Form --> Choice{Save changes?}
    Choice -->|Cancel| Same([Nothing changed])
    Choice -->|Save| Check[Check required fields<br/>and dates]
    Check --> Valid{Details valid?}
    Valid -->|No| Fix[Show what to fix<br/>and keep typed text]
    Fix --> Form

    Valid -->|Yes| Similar[Look for a<br/>similar record]
    Similar --> Found{Similar record<br/>found?}
    Found -->|Yes| Compare[User decides<br/>what to do<br/>Diagram 8]
    Found -->|No| Save[Save record]
    Save --> Saved{Saved?}
    Saved -->|No| Error[Show an error<br/>and keep typed text]
    Error --> Form
    Saved -->|Yes| Done([Record saved])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Type,Pick,Form,Same,Compare user
    class Check,Similar,Save system
    class Mode,Choice,Valid,Found,Saved question
    class Fix,Error problem
    class Done success
```

## 4. Delete a career record

Deleting a record removes it from the Career Profile only. Saved resume versions keep their own copy of the content, called a snapshot, so they do not change. The certificate or resume it came from does not change either.

```mermaid
flowchart TD
    Start([User chooses<br/>Delete on a record]) --> Ask[Explain what is<br/>removed and what stays]
    Ask --> Confirm{Delete it?}
    Confirm -->|No| Kept([Record kept])
    Confirm -->|Yes| Remove[Remove the record from<br/>the Career Profile]
    Remove --> Removed{Removed?}
    Removed -->|No| Error[Show an error<br/>Record is kept]
    Error --> Start
    Removed -->|Yes| Done([Record deleted<br/>Saved resume versions<br/>are unchanged])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Kept user
    class Ask,Remove system
    class Confirm,Removed question
    class Error problem
    class Done success
```

## Three separate import features

Diagrams 5 and 6 use three features that are easy to confuse:

| Feature | SRS | In the MVP? | What it does |
|---|---|---|---|
| Certificate extraction | FR-07 | Optional (Should) | Reads details from a certificate, only when the user asks. |
| Resume text extraction | FR-14 | **Required** (Must) | Reads an uploaded resume so that it can be reviewed, confirmed and tailored. |
| Saving resume details to the Career Profile | FR-32 | Optional (Should) | Copies the resume details the user selects and confirms into the profile. |

So reading a resume always happens when one is uploaded, but nothing from it reaches the Career Profile unless the user chooses that as a separate step.

## 5. Import from a certificate (optional)

This feature is included in the MVP only if time permits (FR-07). The user chooses which type of record to create. CareerVault may suggest a type from the certificate category, for example Experience for an Internship certificate, but the user can always change it and nothing is mapped automatically.

```mermaid
flowchart TD
    Start([User selects<br/>Extract details on<br/>a certificate]) --> Read[Read the file and<br/>show progress]
    Read --> Works{Details found?}
    Works -->|No| Fail[Explain the problem<br/>Nothing is verified]
    Fail --> Next{Try again?}
    Next -->|Yes| Read
    Next -->|No| Manual[Type the details<br/>instead<br/>Diagram 3]

    Works -->|Yes| Show[Show details as unverified<br/>with nothing selected]
    Show --> Review[Review, correct and<br/>select details]
    Review --> Type[Choose the record type<br/>Any suggestion can<br/>be changed]
    Type --> Confirm{Confirm and add<br/>to the profile?}
    Confirm -->|No| Out([Career Profile unchanged<br/>Details stay unverified<br/>with the certificate])
    Confirm -->|Yes| Save[Check and save<br/>Diagram 7]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827

    class Start,Manual,Review,Type,Out user
    class Read,Show,Save system
    class Works,Next,Confirm question
    class Fail problem
```

Confirmed details can also update the certificate's own details, as part of the same confirmation. See [02 – Certificate Vault](02-Certificate-Vault.md), Diagram 8.

## 6. Import from a resume

The first part, reading, reviewing and confirming the resume, is required for the MVP (FR-14, FR-73). The second part, saving details to the Career Profile, is optional for the user and is included only if time permits (FR-32). Tailoring never depends on it.

```mermaid
flowchart TD
    Upload([User uploads a resume<br/>File limits open: OD-05]) --> Read[Local extraction reads<br/>the text automatically,<br/>without external AI]
    Read --> Works{Readable<br/>text found?}
    Works -->|No| Fail[Explain the problem<br/>Nothing is verified]
    Fail -->|Try again| Read
    Fail -->|Use another file| Upload
    Fail -->|Type it in| Manual[Type the content<br/>into the resume]

    Works -->|Yes| Agree{User agrees to<br/>external AI for<br/>this resume?}
    Agree -->|Yes| Organize[External AI<br/>suggests sections]
    Agree -->|No| Hand[Organize the text into<br/>sections by hand]

    Manual --> Keep[Keep content with the<br/>resume, not in the<br/>Career Profile]
    Organize --> Keep
    Hand --> Keep

    Keep --> Check[Review, correct and<br/>confirm the resume<br/>Flow 04, Diagram 4]
    Check --> Tailor([Resume ready<br/>to tailor])

    Keep -.->|Optional| Want{Save details to the<br/>Career Profile?<br/>Optional: FR-32}
    Want -->|Not now| Later([Details stay unverified<br/>with the resume])
    Later -.->|Come back later| Want
    Want -->|Yes| Review[Review, correct and<br/>select details<br/>Nothing is preselected]
    Review --> Confirm{Confirm and add<br/>to the profile?}
    Confirm -->|No| Later
    Confirm -->|Yes| Save[Check and save<br/>Diagram 7]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef undecided fill:#f3e8ff,stroke:#9333ea,color:#111827,stroke-dasharray:5 5

    class Manual,Hand,Check,Later,Review user
    class Read,Organize,Keep,Save system
    class Works,Agree,Want,Confirm question
    class Fail problem
    class Tailor success
    class Upload undecided
```

- **Local extraction** reads the text without an external AI service, so it needs no consent. **External AI** only suggests how to organize the text into sections, and only if the user agrees for this resume. The user can withdraw that agreement at any time.
- Content typed by hand goes into the resume. It reaches the Career Profile only through the optional step, like any other resume detail.
- Confirming the resume and confirming details for the Career Profile are two different choices. The first never adds anything to the profile, and the second does not need the first. The user can save details from a resume they have not confirmed, as long as they review, select and confirm those details.
- This diagram is a summary. [04 – Resume Studio](04-Resume-Studio.md) shows every step, including what happens if AI processing fails.

Details the user does not confirm for the Career Profile stay with the resume until they are confirmed or the resume is deleted. They never enter the Career Profile on their own.

## 7. Check and save imported details

Both imports end here, after the user has confirmed. Imported details must pass the same checks as typed ones.

```mermaid
flowchart TD
    Start([User confirmed the<br/>selected details]) --> Check[Check required fields<br/>and dates]
    Check --> Valid{Details valid?}
    Valid -->|No| Fix[Show what to fix]
    Fix --> Review[Correct the details<br/>and confirm again]
    Review --> Check

    Valid -->|Yes| Similar{Similar information<br/>already saved?}
    Similar -->|Yes| Compare[User decides<br/>what to do<br/>Diagram 8]
    Similar -->|No| Save[Save as verified with<br/>its source type]
    Save --> Saved{Saved?}
    Saved -->|No| Error[Show an error<br/>Details stay unverified]
    Error --> Review
    Saved -->|Yes| Done([Confirmed details are<br/>in the Career Profile])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Review,Compare user
    class Check,Save system
    class Valid,Similar,Saved question
    class Fix,Error problem
    class Done success
```

**After saving**

- The profile and its source are independent. Editing one does not change the other, and the original file is never changed.
- If the user deletes the source certificate or resume, the record and its source type stay. Only the link to the deleted file is removed.

## 8. Handle similar information

A user might type "Python" twice, or import an internship they already entered. The user always decides what happens, and nothing is overwritten silently. [Matching](#matching) lists what is compared.

```mermaid
flowchart TD
    Start([Similar information<br/>found]) --> Kind{What kind of<br/>information?}
    Kind -->|Skill| Tell[Tell the user the<br/>skill is already saved]
    Tell --> Kept([Existing information<br/>unchanged])

    Kind -->|Other record| Both[Show both versions<br/>and their differences]
    Both --> Choice{What does the<br/>user choose?}
    Choice -->|Keep existing| Kept
    Choice -->|Replace existing| Replace[Update the record and<br/>its source type]
    Choice -->|Keep both| Add[Save as a<br/>separate record]
    Replace --> Done([Record saved<br/>as verified])
    Add --> Done

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Kept user
    class Tell,Both,Replace,Add system
    class Kind,Choice question
    class Done success
```

Personal and contact details hold one value each, so "keep both" does not apply to them. If an imported phone number differs from the saved one, for example, the user sees both and chooses which to keep.

## 9. Incomplete profile

A profile is complete when it has a full name, a contact email, at least one education record and at least one skill. A new user can use CareerVault before then. The dashboard encourages them to complete it but never blocks them.

```mermaid
flowchart TD
    Open([User opens<br/>the dashboard]) --> Check{Is the profile<br/>complete?}
    Check -->|Yes| Normal([Dashboard<br/>without a prompt])
    Check -->|No| Prompt[Show a prompt to<br/>complete the profile]
    Prompt --> Choice{Complete it now?}
    Choice -->|Yes| Edit[Add missing details<br/>Diagrams 2 and 3]
    Edit --> Open
    Choice -->|Not now| Continue([Continue using<br/>CareerVault])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827

    class Open,Normal,Edit,Continue user
    class Prompt system
    class Check,Choice question
```

## Requirements covered by each workflow

| Diagram | Workflow | Functional requirements | Acceptance criteria |
|---|---|---|---|
| 1 | Overview | FR-03 to FR-05, FR-12, FR-16 | AC-02, AC-11 |
| 2 | Personal and contact details | FR-03, FR-04, FR-55, FR-63 | AC-02, AC-11, AC-45, AC-54 |
| 3 | Add or edit a record | FR-03, FR-05, FR-55, FR-57, FR-61, FR-65 | AC-02, AC-11, AC-45, AC-47, AC-52, AC-56 |
| 4 | Delete a record | FR-03, FR-05, FR-27, FR-52 | AC-11, AC-57 |
| 5 | Import from a certificate | FR-07, FR-08, FR-50, FR-59, FR-60 | AC-12, AC-14, AC-39, AC-50, AC-51 |
| 6 | Import from a resume | FR-14, FR-15, FR-32, FR-60, FR-64, FR-69 to FR-71, FR-73 | AC-12, AC-20, AC-51, AC-55, AC-61 to AC-64, AC-67, AC-73, AC-75 |
| 7 | Check and save imported details | FR-49, FR-55, FR-57, FR-60 to FR-62, FR-65 | AC-38, AC-45, AC-51 to AC-53, AC-56 |
| 8 | Handle similar information | FR-57, FR-58, FR-61 | AC-48, AC-49, AC-52 |
| 9 | Incomplete profile | FR-42, FR-56 | AC-29, AC-46 |

NFR-01 (login and ownership checks) applies to every workflow. NFR-03 (keep original files, and keep extracted data separate from verified data) applies to Diagrams 5 to 7. NFR-02 (privacy) applies to the external AI step in Diagram 6. NFR-04 (clear errors, and no lost changes) applies wherever something is saved.

## Fields

"Required" means required to save that part. It does not force the user to complete their profile.

| Part of the profile | Required | Optional |
|---|---|---|
| Personal and contact details | Full name, contact email | Phone, location, links (such as LinkedIn or GitHub), summary |
| Education | Institution, qualification | Field of study, start and end dates, grade |
| Skill | Name | None |
| Project | Title, description | Technologies, link, start and end dates |
| Experience | Organization, role, start date | End date, location, description, subtype (such as Internship) |
| Achievement | Title | Issuer, date, description |

## Matching

Two records of the same type are similar when these fields match, ignoring capital letters, leading and trailing spaces, and repeated spaces. Only the user's own records are compared.

| Record type | Fields compared |
|---|---|
| Education | Institution and qualification |
| Skill | Name |
| Project | Title |
| Experience | Organization, role and start date |
| Achievement | Title and issuer |

Two achievements with the same title are also similar if one or both have no issuer. The user still decides what to do.

## Business rules

### Confirmed

These rules were already in the SRS before this flow was designed.

| # | Rule | Diagram | SRS |
|---|---|---|---|
| 1 | Users can only see and change their own Career Profile. | All | FR-03, NFR-01, AC-11 |
| 2 | Each user has one Career Profile and can have many career records. | 1, 3 | Section 6.2 |
| 3 | Users can create, view and update their personal and contact details. | 2 | FR-04, AC-02 |
| 4 | Users can add, view, edit and delete education, skills, projects, experience and achievements. | 3, 4 | FR-05, AC-02 |
| 5 | Extracted information is unverified, and stays out of the Career Profile, until the user confirms it. | 5, 6 | FR-08, FR-32, NFR-03, Sections 3.1 and 3.2 |
| 6 | Users can review and correct extracted certificate details before confirming them. | 5 | FR-08, AC-14 |
| 7 | Users choose which resume details to save. Only selected and confirmed details are saved. | 6 | FR-32, AC-20 |
| 8 | Certificate extraction runs only when the user asks for it. | 5 | FR-07, AC-14 |
| 9 | Saving resume details is optional. A resume can be tailored without it. | 6 | Section 3.1 |
| 10 | If extraction fails, the user sees a clear error and nothing is marked as verified. Retry or manual entry is offered where practical. | 5, 6 | AC-12, Section 4.4 |
| 11 | Deleting a certificate keeps the details already confirmed in the Career Profile. | 7 | FR-49, AC-38 |
| 12 | Later profile changes do not alter saved resume versions. | 4 | Section 6.3 |
| 13 | The dashboard shows a prompt while the profile is incomplete. Completing it is never required. | 9 | FR-42, AC-29 |

### Approved decisions

| ID | Decision | Reason | Diagram | SRS |
|---|---|---|---|---|
| PROF-01 | Each part of the profile has the required and optional fields listed under [Fields](#fields). | Records are quick to save but still useful for resumes. | 2, 3, 7 | FR-55 |
| PROF-02 | A profile is complete with a full name, contact email, one education record and one skill. | A small, reachable goal for a new student. | 9 | FR-56 |
| PROF-03 | Similar records are found by comparing the fields listed under [Matching](#matching). | Small typing differences should not hide a duplicate. | 3, 7 | FR-57 |
| PROF-04 | The same skill is never saved twice. For other records, the user keeps the existing one, replaces it or keeps both. Nothing is silently overwritten. | Only the user knows whether two entries are really the same. | 8 | FR-58 |
| PROF-05 | The user chooses the record type for certificate details. CareerVault may suggest one from the category, and the user can change it. No category is mapped automatically. | A course certificate might show a skill, education or an achievement. | 5 | FR-59 |
| PROF-06 | Information the user types counts as user-confirmed. | The user confirms it by entering it. | 2, 3 | FR-61 |
| PROF-07 | Each record stores its source type: manual, certificate or resume. If the source file is deleted, the record and source type stay and the reference is removed. | The user can see where a record came from, and no record points to a missing file. | 3, 7 | FR-61 |
| PROF-08 | Education is stored as separate career records. | A user may have several, such as school and college. | 3 | FR-04, FR-05 |
| PROF-09 | An internship is a subtype of experience. | Both use the same fields. | 3 | FR-05 |
| PROF-10 | The contact email is separate from the login email. It starts as the login email and can be edited independently. | Users may want a different address on their resume. | 2 | FR-63 |
| PROF-11 | After confirmation, imported information and its source are independent. | A change in one place never causes a surprise in another. | 7 | FR-62 |
| PROF-12 | Unconfirmed resume details stay with the resume until confirmed or the resume is deleted. They never enter the profile automatically. | The user can finish the review later. | 6 | FR-64 |
| PROF-13 | Ask for confirmation before deleting a career record (proposal P1). | Prevents accidental loss. | 4 | FR-52 |
| PROF-14 | An end date cannot be before its start date. Ongoing records can have no end date (P2). | Catches a common mistake while allowing ongoing work. | 3, 7 | FR-65 |
| PROF-15 | Imported details pass the same checks as typed ones (P3). | Extracted text may be incomplete or wrongly formatted. | 7 | FR-60 |
| PROF-16 | Nothing is preselected when reviewing details for import (P4). | Makes every saved detail a deliberate choice. | 5, 6 | FR-60 |
| PROF-17 | Editing a record keeps its source type. Replacing it uses the source type of the new information (OD-11). | The source type shows where the current information came from. | 3, 8 | FR-61 |
| PROF-18 | Two achievements with the same title are similar if one or both have no issuer (OD-12). | An extra question is safer than a missed duplicate. | 3, 7 | FR-57, Section 3.4 |

## Open decisions

All of these are tracked in the SRS.

| ID | Question | Affects | Recommendation |
|---|---|---|---|
| OD-05 | What are the supported file types and file-size limits? | Diagram 6 | Decide during technical design. |
| OD-06 | What retention and backup policy applies after a user deletes something? | Diagram 4 | Decide during technical design. |
