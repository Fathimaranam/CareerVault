# User Flow 02 – Certificate Vault

| Field | Details |
|---|---|
| Status | Rules approved; file limits and retention still open (see [Open decisions](#open-decisions)) |
| Requirements baseline | [SRS v1.3](../../SRS/CareerVault_SRS_v1.3.md) |
| Related requirements | FR-03, FR-06 to FR-09, FR-27 to FR-31, FR-47 to FR-54, NFR-01, NFR-03, NFR-04, NFR-06, AC-03, AC-11 to AC-19, AC-35 to AC-44 |
| Previous flow | [01 – Registration and Authentication](01-Registration-and-Authentication.md) |
| Not covered | Resume uploads, other career records and the technical design of file storage |

This document shows how a user stores, organizes, finds, downloads and deletes certificates. Every flow starts with a logged-in user, who can only see and change their own certificates and collections.

**Five terms to know**

- The **original file** is the exact file the user uploaded. CareerVault never changes it.
- **Certificate details** (also called metadata) are information *about* the file, such as its title, issuer and category. They are stored separately, so editing them does not touch the file.
- A **collection** is a named group of certificates, such as "Internship applications". It works like a playlist: it points to certificates and does not contain copies of them.
- A **file hash** is a fingerprint calculated from a file's contents. Two identical files always have the same hash, even if their names differ. CareerVault uses a common method called SHA-256.
- **AI extraction** means asking AI to read a certificate and suggest its details.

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

Upload is the only required first step. Everything after it is optional and can be done in any order.

```mermaid
flowchart TD
    Start([User opens<br/>Certificate Vault]) --> Upload[Upload a certificate<br/>and enter its details<br/>Diagram 2]
    Upload --> Saved([Certificate saved])

    Saved --> Edit[Edit details, category,<br/>year or semester<br/>Diagram 3]
    Saved --> Collect[Organize with<br/>collections<br/>Diagrams 4 and 5]
    Saved --> Find[Search, filter<br/>and download<br/>Diagram 6]
    Saved --> Delete[Delete the<br/>certificate<br/>Diagram 7]
    Saved -.->|Only if user asks| Extract[Extract details<br/>with AI<br/>Diagram 8]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Start,Upload,Edit,Collect,Find,Delete,Extract user
    class Saved success
```

## 2. Upload and manual details

The user enters the certificate details by hand. Only the title and category are required. If the user already has exactly the same file, they are warned but can still continue. Uploading never starts AI extraction.

```mermaid
flowchart TD
    Choose[User chooses<br/>a certificate file] --> Allowed{File type and size<br/>allowed? Limits<br/>open: OD-05}
    Allowed -->|No| FileError[Explain what is allowed]
    FileError --> Choose

    Allowed -->|Yes| Details[User enters title and<br/>category. Other details<br/>are optional]
    Details --> Valid{Title and<br/>category given?}
    Valid -->|No| DetailError[Show what to fix]
    DetailError --> Details

    Valid -->|Yes| Duplicate{Exact same file<br/>already in this<br/>user's vault?}
    Duplicate -->|Yes| Warn[Warn the user]
    Warn -->|Cancel| Cancelled([Nothing is saved])
    Warn -->|Continue anyway| Save
    Duplicate -->|No| Save[Upload file, show progress,<br/>and store its details]
    Save --> Worked{Everything saved?}
    Worked -->|No| SaveError[Show error and keep<br/>what the user typed]
    SaveError -->|Try again| Save
    Worked -->|Yes| Done([Certificate saved,<br/>no AI extraction runs])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef undecided fill:#f3e8ff,stroke:#9333ea,color:#111827,stroke-dasharray:5 5
    class Choose,Details,Cancelled user
    class Save system
    class Valid,Duplicate,Worked question
    class FileError,DetailError,Warn,SaveError problem
    class Done success
    class Allowed undecided
```

## 3. Edit details, category and academic period

Editing changes only the details. The original file stays exactly as it was uploaded. Academic year and semester are separate dropdowns, and the user can fill in either, both or neither.

```mermaid
flowchart TD
    Open[User opens a certificate<br/>and selects Edit] --> Change[User changes details,<br/>category, academic year<br/>or semester]
    Change --> Action{Save or cancel?}
    Action -->|Cancel| Unchanged([Nothing changes])

    Action -->|Save| Valid{Title and<br/>category given?}
    Valid -->|No| DetailError[Show what to fix]
    DetailError --> Change

    Valid -->|Yes| Update[Update the details only]
    Update --> Worked{Saved?}
    Worked -->|No| SaveError[Show error and keep<br/>the user's changes]
    SaveError -->|Try again| Update
    Worked -->|Yes| Done([Details updated,<br/>original file unchanged])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Open,Change,Unchanged user
    class Update system
    class Action,Valid,Worked question
    class DetailError,SaveError problem
    class Done success
```

**Predefined options**

| Field | Options | Required? |
|---|---|---|
| Category | Course, Workshop, Internship, Competition, Achievement, Conference, Volunteering and Other | Yes |
| Academic year | Years relevant to the user's education. The exact range will be finalized during implementation. | No |
| Semester | Semester 1 to Semester 8 | No |

## 4. Custom collections

Users can create or rename a collection, add or remove certificates, and delete the collection. None of these actions deletes a certificate. Two users can use the same collection name, but one user cannot use it twice. Capital letters and extra spaces are ignored, so "My Internships" and " my  internships " count as the same name.

```mermaid
flowchart TD
    Open([User opens Collections]) --> Action{What does the<br/>user want to do?}

    Action -->|Create or rename| Name[User enters a<br/>collection name]
    Name --> NameOk{Name given and not<br/>already used by<br/>this user?}
    NameOk -->|No| NameError[Show what to fix]
    NameError --> Name
    NameOk -->|Yes| Created([Name saved])

    Action -->|Add certificates| Pick[User picks one or<br/>more certificates]
    Pick --> Link[Link each one once.<br/>Skip any already there]
    Link --> Added([Certificates added.<br/>Other collections<br/>not affected])

    Action -->|Remove a certificate| Unlink[Remove only the link to<br/>this collection]
    Unlink --> Removed([Certificate still<br/>in the vault])

    Action -->|Delete collection| Explain[Explain that its<br/>certificates are kept]
    Explain --> Confirm{User confirms?}
    Confirm -->|No| Kept([Nothing changes])
    Confirm -->|Yes| DeleteCol[Delete the collection<br/>and its links]
    DeleteCol --> Safe([All certificates kept.<br/>Other collections<br/>not affected])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Open,Name,Pick,Kept user
    class Link,Unlink,DeleteCol,Explain system
    class Action,NameOk,Confirm question
    class NameError problem
    class Created,Added,Removed,Safe success
```

## 5. Example: one certificate in several collections

This is an example of the data, not a set of steps. Each line is one link between a certificate and a collection.

```mermaid
flowchart LR
    Python[Python course<br/>certificate] --- Internship([Internship<br/>applications])
    Python --- Technical([Technical skills])
    Hackathon[Hackathon<br/>certificate] --- Internship
    Workshop[Design workshop<br/>certificate]

    classDef certificate fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef collection fill:#f3f4f6,stroke:#6b7280,color:#111827
    class Python,Hackathon,Workshop certificate
    class Internship,Technical collection
```

- The Python certificate is in two collections, but its file is stored only once.
- The workshop certificate is in no collection, which is also allowed.
- If the user deletes "Internship applications", only its two links disappear. Both certificates stay in the vault, and the Python certificate stays in "Technical skills".

This is a **many-to-many relationship**: one collection can have many certificates, and one certificate can be in many collections. The SRS calls each link a `CollectionMembership`.

## 6. Search, filter and download

Certificates without an academic year or semester still appear in search. Downloads always contain the original files. If two files in a ZIP share a name, they get unique names inside the ZIP only.

```mermaid
flowchart TD
    Open([User opens Certificate<br/>Vault or a collection]) --> Search[User searches, or filters<br/>by category, year,<br/>semester or collection]
    Search --> Found{Any matches?}
    Found -->|No| Empty[Explain that nothing<br/>matched and offer to<br/>clear the filters]
    Empty --> Search
    Found -->|Yes| Results[Show matching<br/>certificates]

    Results -->|Open one| View[User views<br/>the certificate]
    View --> One[Prepare the<br/>original file]
    One --> OneReady{File ready?}
    OneReady -->|No| OneError[Show error and<br/>offer to try again]
    OneError --> One
    OneReady -->|Yes| OneDone([Original file<br/>downloaded])

    Results -->|Select several| Limit{Within ZIP limits?<br/>Limits open: OD-05}
    Limit -->|No| TooMany[Explain the limit and ask<br/>user to select fewer]
    TooMany --> Results
    Limit -->|Yes| Zip[Build ZIP with unique<br/>file names and<br/>show progress]
    Zip --> ZipReady{All selected<br/>files included?}
    ZipReady -->|No| ZipError[Deliver no ZIP, show error<br/>and offer to try again]
    ZipError --> Zip
    ZipReady -->|Yes| ZipDone([ZIP downloaded])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef undecided fill:#f3e8ff,stroke:#9333ea,color:#111827,stroke-dasharray:5 5
    class Open,Search,Results,View user
    class One,Zip system
    class Found,OneReady,ZipReady question
    class Empty,OneError,TooMany,ZipError problem
    class OneDone,ZipDone success
    class Limit undecided
```

## 7. Delete a certificate

This is the only action that removes the original file. The collections it belonged to remain, and so do details the user already confirmed in their Career Profile. Extracted details that were never confirmed are deleted with the certificate.

```mermaid
flowchart TD
    Choose[User selects Delete<br/>on a certificate] --> Explain[Explain that the file is<br/>deleted, but confirmed<br/>profile details stay]
    Explain --> Confirm{User confirms?}
    Confirm -->|No| Kept([Nothing changes])

    Confirm -->|Yes| Remove[Delete the certificate,<br/>its file and its<br/>collection links]
    Remove --> Worked{Deleted?}
    Worked -->|No| DeleteError[Show error and<br/>offer to try again]
    DeleteError --> Remove
    Worked -->|Yes| Done([Certificate deleted.<br/>Collections and confirmed<br/>details remain])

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
    class DeleteError problem
    class Done success
    class Backups undecided
```

## 8. Optional AI extraction

This feature is included in the MVP only if time permits (FR-07). If it is built, user review and confirmation is mandatory (FR-08). Confirmed details can also update the certificate's own details, but never replace something the user typed without asking (FR-50).

```mermaid
flowchart TD
    Saved([Saved certificate]) --> Ask[User selects<br/>Extract details]
    Ask --> Read[AI reads the file and<br/>shows progress]
    Read --> Result{Did it work?}

    Result -->|No| Failed[Explain the problem]
    Failed -->|Try again| Ask
    Failed -->|Do it manually| Manual([Enter details by hand<br/>Diagram 3])

    Result -->|Fully or partly| Show[Show suggested details<br/>marked as unverified]
    Show --> Review[User reviews, corrects and<br/>fills in missing details]
    Review --> Confirm{User confirms?}
    Confirm -->|No| NotAdded([Stays unverified,<br/>Career Profile unchanged])
    Confirm -->|Yes| Add[Add confirmed details<br/>to Career Profile]
    Add --> Typed{Would they replace<br/>details the user<br/>typed?}
    Typed -->|No| Own[Update confirmed fields<br/>on the certificate]
    Typed -->|Yes| Pick[User chooses which<br/>value to keep]
    Pick --> Own
    Own --> Done([Confirmed details saved,<br/>original file unchanged])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Saved,Ask,Review,Manual,NotAdded,Pick user
    class Read,Show,Add,Own system
    class Result,Confirm,Typed question
    class Failed problem
    class Done success
```

## Business rules

### Confirmed

These rules come from the SRS.

| # | Rule | Diagram | SRS |
|---|---|---|---|
| 1 | Uploading a certificate never starts AI extraction. | 2 | FR-06, AC-13 |
| 2 | Users enter and edit certificate details by hand. Every feature except extraction itself works without AI. | 2, 3 | FR-06, AC-03, Section 3.2 |
| 3 | The original file is never altered or replaced. It is removed only when the user deletes it. | 2 to 8 | NFR-03, Section 3.2 |
| 4 | Users can categorize their certificates. | 2, 3 | FR-06, FR-09, FR-47 |
| 5 | Academic year and semester are both optional. Certificates without them still appear in search, collections and downloads. | 2, 3, 6 | FR-29, AC-16 |
| 6 | Users can create and delete custom collections. | 4 | FR-30, AC-17 |
| 7 | A certificate can be in no, one or many collections, but only once in each. | 4, 5 | FR-30, AC-19, Section 6.2 |
| 8 | Removing a certificate from a collection, or deleting the collection, never deletes the certificate or affects its other collections. | 4, 5 | FR-30, AC-19 |
| 9 | Users can search, filter and view their certificates. | 6 | FR-09 |
| 10 | Users can download one original file, or several as a ZIP containing exactly the files selected. | 6 | FR-28, FR-31, AC-15, AC-18 |
| 11 | Deleting a certificate removes its file and collection links, but not the collections. | 7 | FR-09, FR-27, Section 6.2 |
| 12 | AI extraction runs only when the user asks. Details stay unverified, and out of the Career Profile, until the user confirms them. | 8 | FR-07, FR-08, AC-14 |
| 13 | If extraction fails or is incomplete, the user can enter or correct details by hand. Nothing is marked as verified. | 8 | AC-12, Section 3.2 |
| 14 | Users can access only their own certificates and collections. | All | FR-03, NFR-01, AC-11 |
| 15 | Long actions show progress. Errors are clear and do not lose what the user typed. | 2 to 8 | NFR-04, NFR-06 |

### Approved decisions

| ID | Decision | Reason | Diagram | SRS |
|---|---|---|---|---|
| CERT-01 | Title and category are mandatory. Issuer and issue date are optional. Categories come from a predefined list of eight, including "Other". | Quick to save, while every certificate can still be found. | 2, 3 | FR-47 |
| CERT-02 | Users can rename collections. Names are unique for each user, not across all users. Comparison ignores capital letters, leading and trailing spaces, and repeated spaces. | Avoids confusion without one user's names affecting another's. | 4 | FR-48 |
| CERT-03 | Deleting a certificate keeps details already confirmed in the Career Profile, and the user is told first. | The user confirmed those details as their own career information. | 7 | FR-49 |
| CERT-04 | Confirmed extracted details can update the certificate's own details. Only confirmed fields change, and typed details are never silently replaced. | The user's own entries take priority over an AI suggestion. | 8 | FR-50 |
| CERT-05 | Use SHA-256 to find exact copies among the user's own certificates. Warn, and let the user continue or cancel. Never reject automatically. | File names are unreliable, and the user may want both copies. | 2 | FR-51 |
| CERT-06 | Academic year and semester are independently optional and chosen from dropdowns, with Semester 1 to Semester 8. A semester does not need a year. | Works for graduates and for courses outside college, and keeps entries consistent for filtering. | 2, 3 | FR-29 |
| CERT-07 | Ask for confirmation before deleting a certificate or a collection. | Prevents accidental loss. | 4, 7 | FR-52 |
| CERT-08 | Never deliver an incomplete ZIP. | A missing file could go unnoticed. | 6 | FR-53 |
| CERT-09 | Give files that share a name unique names inside the ZIP, without changing the originals. | Otherwise one file could replace the other. | 6 | FR-53 |
| CERT-10 | Users can filter by category, academic year, semester and collection. | These are the ways users organize certificates. | 6 | FR-54 |

## Open decisions

All of these are tracked in the SRS.

| ID | Question | Affects | Recommendation |
|---|---|---|---|
| OD-05 | What are the supported file types, file-size limits and ZIP download limits? | Diagrams 2 and 6 | Decide during technical design. |
| OD-06 | What retention and backup policy applies after a user deletes a file? | Diagram 7 | Decide during technical design. |
