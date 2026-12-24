# User Flow 04 – Resume Studio: Existing Resume

| Field | Details |
|---|---|
| Status | Rules RES-01 to RES-27 approved; file limits and retention still open (see [Open decisions](#open-decisions)) |
| Requirements baseline | [SRS v1.5](../../SRS/CareerVault_SRS_v1.5.md) |
| Related requirements | FR-03, FR-13 to FR-15, FR-19, FR-27, FR-32, FR-51, FR-52, FR-61, FR-64, FR-66 to FR-78, NFR-01 to NFR-06, NFR-10, NFR-11, AC-05, AC-11, AC-12, AC-52, AC-55, AC-58 to AC-75 |
| Previous flow | [03 – Career Profile](03-Career-Profile.md) |
| Not covered | Tailoring, generating a new resume, versions, export, and the technical design of text extraction and AI processing |

This document shows how a user uploads an existing resume, checks what CareerVault read from it, corrects it and confirms it, so that it is ready to tailor. Every flow starts with a logged-in user, who can only see and change their own resumes.

**Six terms to know**

- The **original file** is the exact PDF or DOCX the user uploaded. CareerVault never changes it.
- **Local extraction** means CareerVault reads the text in the file itself, without an external AI service. It starts automatically.
- **External AI processing** means sending the text to an outside AI service, which suggests how to organize it into sections. It happens only if the user agrees.
- **Raw text** is exactly what extraction read. It is kept separately from the user's corrections.
- **Confirming** means the user says the content accurately represents their resume. It adds nothing to the Career Profile.
- A **resume version** is a saved snapshot of a tailored or generated resume. Nothing in this flow creates one.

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

A resume must be confirmed before it can be tailored. Saving details to the Career Profile is a separate, optional step that tailoring never needs.

```mermaid
flowchart TD
    Start([User opens<br/>Resume Studio]) --> Upload[Upload a resume<br/>Diagram 2]
    Upload --> Read[Read and organize<br/>the text<br/>Diagram 3]
    Read --> Review[Review, correct<br/>and confirm<br/>Diagram 4]
    Review --> Ready([Confirmed resume,<br/>ready to tailor])

    Ready --> Edit[Edit it again<br/>Diagram 5]
    Edit --> Review
    Ready --> Again[Read the file again<br/>Diagram 6]
    Ready --> Original[Preview or download<br/>the original<br/>Diagram 7]
    Ready --> Delete[Delete the resume<br/>Diagram 8]
    Ready --> Withdraw[Withdraw AI consent<br/>Diagram 9]
    Review -..->|Optional| Profile[Save details to the<br/>Career Profile<br/>Flow 03]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Upload,Review,Edit,Again,Original,Delete,Withdraw,Profile user
    class Read system
    class Ready success
```

Reading again, previewing, downloading, deleting and withdrawing consent do not require a confirmed resume. They are drawn after it only to keep the diagram simple. Saving details to the Career Profile does not require one either, but the user must review, select and confirm those details separately.

**What is stored for each resume**

| Item | What it is | Changed by the user? |
|---|---|---|
| Original file | The uploaded PDF or DOCX | Never |
| Raw text | What extraction read from the file | Never |
| Resume content | The sections the user reviews and corrects. It is either an **unconfirmed draft** or **confirmed**. | Yes |

## 2. Upload a resume

The title is filled in from the file name, and the user can change it. If the user already has exactly the same file, they are warned but can still continue. A newer resume is always a separate entry and never replaces another one.

```mermaid
flowchart TD
    Choose[User chooses a<br/>PDF or DOCX file] --> Allowed{File type and size<br/>allowed? Limits<br/>open: OD-05}
    Allowed -->|No| FileError[Explain what is allowed]
    FileError --> Choose

    Allowed -->|Yes| Details[Check the title and<br/>optionally add a<br/>target role]
    Details --> Titled{Title given?}
    Titled -->|No| TitleError[Ask for a title]
    TitleError --> Details

    Titled -->|Yes| Duplicate{Exact same file<br/>already in this<br/>user's resumes?}
    Duplicate -->|Yes| Warn[Warn the user]
    Warn -->|Cancel| Cancelled([Nothing is saved])
    Warn -->|Continue| Save[Upload file and<br/>show progress]
    Duplicate -->|No| Save
    Save --> Worked{Upload saved?}
    Worked -->|No| SaveError[Show error and keep<br/>what the user typed]
    SaveError -->|Try again| Save
    Worked -->|Yes| Done([Resume saved. Reading<br/>starts automatically<br/>Diagram 3])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef undecided fill:#f3e8ff,stroke:#9333ea,color:#111827,stroke-dasharray:5 5

    class Choose,Details,Cancelled user
    class Save system
    class Titled,Duplicate,Worked question
    class FileError,TitleError,Warn,SaveError problem
    class Done success
    class Allowed undecided
```

## 3. Read and organize the text

This happens in two stages. **Local extraction** reads the text and starts automatically. **Organizing the text into sections** can use an external AI service, but only after the user has seen a clear notice and agreed. A user who declines organizes the text by hand and can agree later.

```mermaid
flowchart TD
    Start([Resume saved]) --> Extract[Read the text without<br/>external AI and<br/>show progress]
    Extract --> Found{Readable<br/>text found?}

    Found -->|No| Problem[Explain the problem,<br/>such as a scanned file]
    Problem -->|Try again| Extract
    Problem -->|Use another file| Another([Upload another file<br/>Diagram 2])
    Problem -->|Type it in| Manual[Type the content<br/>into the resume]

    Found -->|Yes| Raw[Store the raw text]
    Raw --> Notice[Explain what would be<br/>sent to external AI<br/>and why]
    Notice --> Agree{User agrees for<br/>this resume?}
    Agree -->|No| Hand[Show the raw text for<br/>the user to organize<br/>into sections]
    Hand -.->|Agree later| Later([Read again and compare<br/>Diagram 6])

    Agree -->|Yes| Organize[AI suggests sections.<br/>Unrecognized content<br/>goes under Other]
    Organize --> Worked{Did it work?}
    Worked -->|No| AiError[Explain the problem.<br/>Raw text is kept]
    AiError -->|Try again| Organize
    AiError -->|Do it by hand| Hand

    Worked -->|Yes| Draft([Unconfirmed draft<br/>ready to review<br/>Diagram 4])
    Hand --> Draft
    Manual --> Draft

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Another,Manual,Hand,Later user
    class Extract,Raw,Notice,Organize system
    class Found,Agree,Worked question
    class Problem,AiError problem
    class Draft success
```

- Consent is asked separately for each resume and covers only organizing its text into sections. AI processing for tailoring will be decided when that flow is designed.
- The same consent is reused if the user reads this resume again for the same purpose (Diagram 6). The user can withdraw it at any time (Diagram 9).
- If the user agrees later, the AI result is a separate draft to compare (Diagram 6). It never overwrites what they organized by hand.
- The MVP does not promise to read scanned or image-only resumes.
- If the user uploads another file, it becomes a separate resume. The first one stays until the user deletes it.
- Typed content goes into the resume. The user is never made to add it to their Career Profile.

**Sections**

| Section | Notes |
|---|---|
| Contact Details, Summary, Education, Skills, Projects, Experience, Achievements | The seven supported sections |
| Other | Keeps anything that does not fit the supported sections, so nothing is lost |

## 4. Review, correct and confirm

The user compares the content with their real resume and fixes any mistakes. Corrections are saved automatically as an unconfirmed draft, so the user can leave and continue later.

```mermaid
flowchart TD
    Open([User opens an<br/>unconfirmed draft]) --> Review[Review the sections and<br/>correct, add or<br/>move content]
    Review --> Auto[Save corrections<br/>automatically as a draft]
    Auto --> AutoWorked{Draft saved?}
    AutoWorked -->|No| AutoError[Show error and keep<br/>what the user typed]
    AutoError -->|Try again| Auto
    AutoWorked -->|Yes| Next{What next?}
    Next -->|Keep correcting| Review
    Next -->|Leave for now| Later([Draft kept,<br/>not confirmed])
    Next -->|Confirm| Content{At least one section,<br/>or Other,<br/>has content?}

    Content -->|No| Empty[Explain that the<br/>resume is empty]
    Empty --> Review
    Content -->|Yes| Gaps{Sections missing, or<br/>content only<br/>under Other?}
    Gaps -->|Yes| Warn[Show a warning.<br/>It does not block]
    Warn --> Sure{Does this accurately<br/>represent the<br/>resume?}
    Gaps -->|No| Sure
    Sure -->|Not yet| Review
    Sure -->|Yes, confirm| Save[Save the content on the<br/>resume as confirmed]
    Save --> Saved{Saved?}
    Saved -->|No| SaveError[Show error. The draft<br/>stays unconfirmed]
    SaveError -->|Try again| Save
    Saved -->|Yes| Done([Resume confirmed,<br/>ready to tailor])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Open,Review,Later user
    class Auto,Save system
    class AutoWorked,Next,Content,Gaps,Sure,Saved question
    class AutoError,Empty,Warn,SaveError problem
    class Done success
```

Confirming saves the reviewed content on the resume itself. It does not create a resume version, and it does not add anything to the Career Profile.

**Two different confirmations**

| | Confirm the resume (this flow) | Save details to the Career Profile (flow 03) |
|---|---|---|
| What the user is saying | "This accurately represents my resume." | "Add these details to my profile." |
| Needed for tailoring? | Yes | No |
| Needs the other one first? | No | No |
| Changes the Career Profile? | No | Yes, only the selected details |
| In the MVP? | Required | If time permits (FR-32) |

The field and date checks for career records apply only when details are saved to the Career Profile. They do not block confirming a resume.

## 5. Edit a confirmed resume

A confirmation applies only to the content the user confirmed. If that content changes, the user must confirm again before the next tailoring.

Changes are saved automatically, and the MVP does not keep a copy of the earlier confirmed content. A user who changes their mind cannot restore it. They edit the current draft and confirm it again.

```mermaid
flowchart TD
    Open([User opens a<br/>confirmed resume]) --> Edit[User edits<br/>the resume]
    Edit --> Changed{Did the resume<br/>content change?}
    Changed -->|No, only title<br/>or target role| Still([Resume stays<br/>confirmed])
    Changed -->|Yes| Remove[Remove the confirmation<br/>and save as an<br/>unconfirmed draft]
    Remove --> Blocked[Tailoring waits until<br/>the user confirms again]
    Blocked --> Again([Review and confirm<br/>Diagram 4])
    Remove -.-> NoRestore[Earlier confirmed content<br/>cannot be restored]
    Remove -.-> Versions[Existing resume versions<br/>do not change]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Open,Edit,Again user
    class Remove,Blocked,NoRestore,Versions system
    class Changed question
    class Still success
```

## 6. Read the file again

A user might do this after a poor first result, or after agreeing to AI processing. The new result is a separate draft. It never overwrites corrections, and the user decides section by section what to use.

```mermaid
flowchart TD
    Start([User selects<br/>Read again]) --> Consent{Consent for this<br/>resume given and<br/>not withdrawn?}
    Consent -->|Yes| Auto[Read again, then AI<br/>suggests sections<br/>as in Diagram 3]
    Consent -->|No| Ask[Read again, then ask for<br/>consent or organize by<br/>hand, as in Diagram 3]
    Auto --> Worked{Did it work?}
    Ask --> Worked
    Worked -->|No| Failed[Explain the problem.<br/>Current content is<br/>unchanged]
    Failed -->|Try again| Consent
    Failed -->|Stop| Same([Current content<br/>stays as it was])

    Worked -->|Yes| Draft[Keep the result as a<br/>separate new draft]
    Draft --> Compare[Compare one section:<br/>current and new]
    Compare -.->|Leave| Paused([New draft is kept<br/>to continue later])
    Paused -.->|Return| Compare
    Compare --> Choice{Use the new<br/>section?}
    Choice -->|Yes| Replace[Replace only<br/>this section]
    Choice -->|No| Keep[Keep the<br/>current section]
    Replace --> More{More sections<br/>to compare?}
    Keep --> More
    More -->|Yes| Compare
    More -->|No| Remove[Delete the<br/>new draft]
    Remove --> Any{Was anything<br/>replaced?}
    Any -->|No| Same
    Any -->|Yes| Again([Unconfirmed draft.<br/>Review and confirm<br/>Diagram 4])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827

    class Start,Compare,Paused,Same,Again user
    class Auto,Ask,Draft,Replace,Keep,Remove system
    class Consent,Worked,Choice,More,Any question
    class Failed problem
```

The new draft is temporary. It is deleted once the user finishes comparing, but kept if they leave partway. Deleting it does not affect the raw text or the current content.

There is no option to replace the whole resume at once. If the resume was confirmed, replacing a section is a content change, so the earlier confirmed content cannot be restored (see Diagram 5).

## 7. Preview or download the original

The user always gets the exact file they uploaded. Seeing it during review also makes mistakes easier to spot.

```mermaid
flowchart TD
    Open([User opens<br/>a resume]) --> Choice{Preview or<br/>download?}
    Choice -->|Preview| Show[Show the<br/>original file]
    Choice -->|Download| Send[Prepare the<br/>original file]
    Show --> Worked{Did it work?}
    Send --> Worked
    Worked -->|No| Error[Show error and<br/>offer to try again]
    Error --> Choice
    Worked -->|Yes| Done([Original file shown<br/>or downloaded])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Open user
    class Show,Send system
    class Choice,Worked question
    class Error problem
    class Done success
```

## 8. Delete a resume

This is the only action that removes the original file. The user is told what will be deleted and what will stay before they confirm.

```mermaid
flowchart TD
    Choose[User selects Delete<br/>on a resume] --> Explain[Explain what is deleted<br/>and what stays]
    Explain --> Confirm{User confirms?}
    Confirm -->|No| Kept([Nothing changes])
    Confirm -->|Yes| Remove[Delete the resume<br/>and its file]
    Remove --> Worked{Deleted?}
    Worked -->|No| Error[Show error and<br/>offer to try again]
    Error --> Remove
    Worked -->|Yes| Done([Resume deleted.<br/>Versions, applications and<br/>profile records remain])
    Done -.-> Backups[Backups and retention<br/>open: OD-06]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef undecided fill:#f3e8ff,stroke:#9333ea,color:#111827,stroke-dasharray:5 5

    class Choose,Kept user
    class Explain,Remove system
    class Confirm,Worked question
    class Error problem
    class Done success
    class Backups undecided
```

| Deleted | Stays |
|---|---|
| Original file | Resume versions already saved. They are independent snapshots and do not need the original file. |
| Raw text | Applications linked to those versions |
| Corrections and drafts | Details already confirmed in the Career Profile. They keep the source type "resume" but lose their link to the file. |
| Details not saved to the Career Profile | |

## 9. Withdraw AI consent

The user can change their mind at any time. Withdrawing stops external AI from being used for this resume in the future. It does not delete what AI has already produced.

```mermaid
flowchart TD
    Open([User opens a resume<br/>with AI consent]) --> Withdraw[User selects<br/>Withdraw consent]
    Withdraw --> Save[Record that consent<br/>is withdrawn]
    Save --> Worked{Saved?}
    Worked -->|No| Error[Show error and<br/>offer to try again]
    Error --> Save
    Worked -->|Yes| Done([External AI is no longer<br/>used for this resume])
    Done -.-> Kept[Results already<br/>generated stay]
    Done -.-> Later[The user can organize<br/>by hand or give<br/>new consent]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Open,Withdraw,Later user
    class Save,Kept system
    class Worked question
    class Error problem
    class Done success
```

## Requirements covered by each workflow

| Diagram | Workflow | Functional requirements | Acceptance criteria | Decisions |
|---|---|---|---|---|
| 1 | Overview | FR-13 to FR-15, FR-32, FR-73 | AC-05, AC-11, AC-67, AC-75 | RES-01, RES-02, RES-25 |
| 2 | Upload a resume | FR-13, FR-51, FR-66, FR-67 | AC-05, AC-58 to AC-60 | RES-03, RES-11 to RES-13 |
| 3 | Read and organize the text | FR-14, FR-64, FR-67 to FR-71 | AC-05, AC-12, AC-61 to AC-65, AC-73 | RES-03, RES-05, RES-06, RES-08, RES-12, RES-15, RES-16, RES-19, RES-20, RES-26 |
| 4 | Review, correct and confirm | FR-14, FR-64, FR-72 to FR-74 | AC-05, AC-55, AC-65 to AC-68 | RES-01, RES-02, RES-04, RES-06, RES-07, RES-09, RES-23 |
| 5 | Edit a confirmed resume | FR-19, FR-66, FR-75 | AC-69 | RES-13, RES-17, RES-24 |
| 6 | Read the file again | FR-14, FR-68, FR-70, FR-75, FR-76 | AC-12, AC-69, AC-70, AC-73, AC-74 | RES-08, RES-10, RES-17, RES-22, RES-24, RES-26, RES-27 |
| 7 | Preview or download the original | FR-77 | AC-71 | RES-14 |
| 8 | Delete a resume | FR-27, FR-52, FR-61, FR-64, FR-78 | AC-52, AC-55, AC-72 | RES-08, RES-18, RES-21 |
| 9 | Withdraw AI consent | FR-70 | AC-73 | RES-26 |

FR-03 and NFR-01 (login and ownership checks) apply to every workflow. NFR-03 (keep the original file, and keep raw data separate) applies to Diagrams 2 to 9. NFR-04 and NFR-06 (clear errors, no lost changes and visible progress) apply wherever something is read, saved or deleted. NFR-02 (privacy) applies especially to the consent steps in Diagrams 3, 6 and 9. NFR-05 and NFR-10 (clear labels and accessibility) apply to every page.

## Business rules

### Confirmed

These rules were already in the SRS before this flow was designed.

| # | Rule | Diagram | SRS |
|---|---|---|---|
| 1 | Users can access only their own resumes. | All | FR-03, NFR-01, AC-11 |
| 2 | An existing resume can be uploaded as PDF or DOCX. | 2 | FR-13, Section 4.3 |
| 3 | Readable text is extracted and organized into sections for the user to review. | 3, 4 | FR-14, AC-05 |
| 4 | The original file is never overwritten. | All | NFR-03, Section 3.1 |
| 5 | Details from a resume never enter the Career Profile automatically. | 3, 4 | FR-64, Section 3.1 |
| 6 | Saving resume details to the Career Profile is optional, and tailoring does not need it. | 1, 4 | FR-32, Section 3.1 |
| 7 | If reading or AI processing fails, the user sees a clear error and nothing is marked as verified. Retry or manual entry is offered where practical. | 3, 6 | AC-12, Section 4.4 |
| 8 | AI suggestions are labelled as suggestions and reviewed by the user. | 3, 4 | NFR-11 |
| 9 | Saved resume versions are snapshots and do not change later. | 5, 8 | Section 6.3 |
| 10 | Deleting a resume keeps the career records created from it, and removes their link to the file. | 8 | FR-61, AC-52 |

### Approved decisions

| ID | Decision | Reason | Diagram | SRS |
|---|---|---|---|---|
| RES-01 | Confirming means the content accurately represents the user's resume. It adds nothing to the Career Profile. | Keeps two different choices separate. | 1, 4 | FR-73 |
| RES-02 | Confirmation is required before tailoring. Users can correct the content first. | Tailoring should not build on misread text. | 1, 4 | FR-14, FR-15, FR-73 |
| RES-03 | Text extraction starts automatically after a successful upload. | The user uploads a resume so that it can be read. | 2, 3 | FR-14 |
| RES-04 | Save stores reviewed content on the resume itself. Versions are created only for tailored or generated results. | Keeps the source separate from the results. | 4 | FR-73 |
| RES-05 | If extraction fails, users can type content directly into the resume, without adding it to their Career Profile. | A file that cannot be read should not block the user. | 3 | FR-69 |
| RES-06 | Seven sections are supported. Unrecognized content is kept under "Other". | Nothing from the resume is lost. | 3, 4 | FR-14, Section 3.5 |
| RES-07 | At least one section must have content before confirming. Missing sections give a warning only. | Real resumes vary. | 4 | FR-74 |
| RES-08 | Raw text is kept separately from corrected content until the resume is deleted. | The user can always check what was read. | 3, 6, 8 | FR-68 |
| RES-09 | Incomplete corrections are saved automatically as an unconfirmed draft. | The user can finish later without losing work. | 4 | FR-72 |
| RES-10 | Reading again creates a new draft and never overwrites corrections. The user compares before deciding. | Protects the user's work. | 6 | FR-76 |
| RES-11 | SHA-256 finds exact duplicates among the user's own resumes. Warn, then Continue or Cancel. | Same behaviour as certificates. | 2 | FR-51 |
| RES-12 | A newer resume is a separate entry and never replaces another automatically. | The user decides what to remove. | 2, 3 | FR-67 |
| RES-13 | The title is mandatory, filled in from the file name and editable. The target role is optional. | Quick to save and easy to recognize. | 2, 5 | FR-66 |
| RES-14 | Users can preview and download the original file. | Makes review easier, and the file belongs to the user. | 7 | FR-77 |
| RES-15 | Reading scanned or image-only resumes is not promised in the MVP. Explain the problem and offer another file or manual entry. | Results from images are less reliable. | 3 | FR-69, Section 3.5 |
| RES-16 | Before external AI processing, explain what is sent and why, and get explicit consent. Local extraction and external AI processing are kept distinct. | A resume contains personal information. | 3 | FR-70, NFR-02 |
| RES-17 | A content change after confirmation removes the confirmation. The user confirms again before the next tailoring. Saved versions do not change. | A confirmation is only true for the content the user saw. | 5, 6 | FR-75 |
| RES-18 | Confirm before deleting a resume. Explain that the original file, raw text, corrections and unconfirmed details are deleted, and that confirmed Career Profile records stay. | Prevents accidental loss. | 8 | FR-52, FR-78 |
| RES-19 | If the user declines AI processing, show the raw text and let them organize it by hand. They can agree later. | Saying no must be a real choice. | 3 | FR-71 |
| RES-20 | Consent is asked for each resume and covers only organizing its sections. | The user knows exactly what they are agreeing to. | 3 | FR-70 |
| RES-21 | Deleting a resume does not delete saved versions or the applications linked to them. They do not depend on the original file. The deletion message explains this. | Users may need a record of what they sent. | 8 | FR-78 |
| RES-22 | After reading again, users compare and replace section by section. The whole resume is never replaced automatically. | Good corrections are not lost. | 6 | FR-76 |
| RES-23 | Content only under "Other" is enough to confirm, with a warning that it could not be categorized. | An unusual layout should not block the user. | 4 | FR-74 |
| RES-24 | In the MVP, users cannot restore an earlier confirmed state after content changes are made and saved automatically. They edit the current draft and confirm it again. Saved versions do not change. | Restoring would mean storing an extra copy of the content. | 5, 6 | FR-75 |
| RES-25 | A resume does not need to be confirmed before its details are saved to the Career Profile. The user reviews, selects and confirms those details separately, and nothing is imported automatically (OD-13). | The two confirmations answer different questions. | 1 | FR-32 |
| RES-26 | Consent can be reused for the same resume and purpose when reading it again. The user can withdraw it at any time, which stops future external AI processing for that resume but does not delete results already generated (OD-14). | Avoids asking the same question twice, while the user stays in control. | 3, 6, 9 | FR-70 |
| RES-27 | The draft from reading again is deleted once the user finishes comparing. If they leave partway, it is kept so they can continue (OD-15). | No leftover copies, and no lost work. | 6 | FR-76 |

## Open decisions

All of these are tracked in the SRS.

| ID | Question | Affects | Recommendation |
|---|---|---|---|
| OD-05 | What are the file-size limits and exact file checks? PDF and DOCX are already fixed by FR-13. | Diagram 2 | Decide during technical design. |
| OD-06 | What retention and backup policy applies after a user deletes a file? | Diagram 8 | Decide during technical design. |

### Left for later design

- AI consent for tailoring, including how it relates to withdrawn consent, when the tailoring flow is designed (RES-20, RES-26).
- How to preview DOCX files, during architecture design. Browsers cannot display them on their own.
