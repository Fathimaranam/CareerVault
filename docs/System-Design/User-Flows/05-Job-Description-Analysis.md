# User Flow 05 – Job Description Analysis

| Field | Details |
|---|---|
| Status | Decisions JD-01 to JD-18 approved, but not yet in the SRS (see the [SRS change proposal](../../SRS/CareerVault_SRS_v1.6_Change_Proposal.md)). Only the retention policy is still open (see [Open decisions](#open-decisions)) |
| Requirements baseline | [SRS v1.5](../../SRS/CareerVault_SRS_v1.5.md) |
| Related requirements | FR-03, FR-05, FR-10 to FR-12, FR-24, FR-27, FR-52, FR-64, NFR-01, NFR-02, NFR-04 to NFR-06, NFR-10, NFR-11, AC-04, AC-11, AC-12 |
| Previous flow | [04 – Resume Studio: Existing Resume](04-Resume-Studio.md) |
| Not covered | Resume tailoring and generation, application tracking, learning recommendations, and the technical design of matching and AI processing |

This document shows how a user analyzes a job description, sees how it compares with their Career Profile, and saves it if they want to. Every flow starts with a logged-in user, who can only see and use their own profile and job descriptions.

**Eight terms to know**

- A **job description** is the text of a job or internship advert that the user pastes or types.
- A **requirement** is one thing the job asks for, such as "Python" or "a degree in Computer Science". It may be **required** or only **preferred**.
- An **exact keyword match** finds the same words in the job description and in a career record. It does not need external AI.
- A **semantic match** finds the same meaning in different words. For example, "built REST services" may match "API development". This uses external AI.
- **Evidence** is the actual career record that supports a match, such as a project or an internship.
- A **missing requirement** is one that nothing in the Career Profile supports. The user may still have the skill but not have added it yet.
- The **overall match percentage** is a rough estimate of how much of the job description the profile supports.
- **Keyword-only results** are shown when external AI is not used. They are incomplete and have no percentage.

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

A user can analyze a job description without saving anything. Saving, adding missing information and preparing a resume are all optional next steps.

```mermaid
flowchart TD
    Start([User opens Job<br/>Description Analyzer]) --> Choose{New or saved?}
    Choose -->|New| Enter[Enter and analyze a<br/>job description<br/>Diagrams 2 and 3]
    Choose -->|Saved| Reopen[Reopen a saved one<br/>Diagram 6]
    Enter --> Results([See the results<br/>Diagram 4])
    Reopen --> Results
    Results -.->|Optional| Save[Save it<br/>Diagram 5]
    Results -.->|Optional| Add[Add missing information<br/>to the Career Profile<br/>Flow 03]
    Results -.->|Optional| Tailor[Use it for a resume<br/>Later flow]
    Reopen --> Delete[Delete it<br/>Diagram 7]

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Enter,Reopen,Save,Add,Tailor,Delete user
    class Choose question
    class Results success
```

A user can also save a job description before analyzing it (Diagram 5).

## 2. Enter and analyze a job description

The system first reads the job description to find what the job asks for. This uses external AI, so the user is asked for consent the first time. Comparing the requirements with the user's profile is a separate step (Diagram 3).

```mermaid
flowchart TD
    Open([User starts a<br/>new analysis]) --> Paste[Paste or type the<br/>job description]
    Paste --> Text{Text entered and<br/>within the limits?}
    Text -->|Yes| Consent{Consent for AI<br/>job analysis?}
    Text -->|No| TextError[Explain what is needed]
    TextError --> Paste

    Consent -->|Not asked yet| Ask[Explain what is sent to<br/>external AI and why]
    Ask --> Agree{User agrees?}
    Agree -->|No| Keyword([Keyword matches only<br/>Diagram 3])
    Consent -->|Declined or withdrawn| Keyword
    Agree -->|Yes| Read[AI finds role details,<br/>skills, qualifications<br/>and keywords]
    Consent -->|Given| Read

    Read --> Worked{Did AI work?}
    Worked -->|No| Failed[Explain the problem and<br/>keep the typed text]
    Failed -->|Try again| Read
    Failed -->|Continue without AI| Keyword
    Worked -->|Yes| Found{Job requirements<br/>found?}
    Found -->|Yes| Match([Match with the<br/>Career Profile<br/>Diagram 3])
    Found -->|No| None[Explain that no<br/>requirements were found]
    None -->|Change the text| Paste

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827

    class Open,Paste user
    class Ask,Read,Match,Keyword system
    class Text,Consent,Agree,Worked,Found question
    class TextError,Failed,None problem
```

**Consent for AI job analysis**

- The user is asked once, not for every job description. The notice explains what is sent and why.
- Only information necessary for the analysis is sent: the job description and the career information needed for matching. Personal and contact details that are not needed, such as phone number and email address, are left out.
- The user can withdraw consent at any time. External AI is then no longer used for job analysis, but results already saved stay.
- A user who declined can agree later.
- This consent is separate from the consent for organizing an uploaded resume (flow 04). It does not cover resume tailoring.

AI results are labelled as suggestions and may contain mistakes. The original text stays visible so that the user can check them.

## 3. Match with the Career Profile

Matching combines three things: exact keywords, meaning, and evidence from saved records. A match counts only if a real career record supports it, so AI can never claim a skill that is not in the profile.

```mermaid
flowchart TD
    Start([Job description<br/>ready to match]) --> Records{Any career<br/>records to compare?}
    Records -->|No| NoData([Show the requirements<br/>without a percentage.<br/>Offer to add records])
    Records -->|Yes| Exact[Look for exact keywords<br/>in every career record]
    Exact --> Allowed{Consent given and<br/>AI available?}
    Allowed -->|No| Partial([Show keyword matches,<br/>labelled incomplete,<br/>without a percentage])
    Allowed -->|Yes| Semantic[AI looks for the same<br/>meaning in different<br/>words]
    Semantic --> Worked{Did AI work?}
    Worked -->|No| Failed[Explain the problem]
    Failed -->|Try again| Semantic
    Failed -->|Continue without AI| Partial

    Worked -->|Yes| Kind{Can a career record<br/>show this<br/>requirement?}
    Kind -->|No, such as location| Aside[List it separately.<br/>It is not counted]
    Kind -->|Yes| Evidence{Does a real career<br/>record support it?}
    Evidence -->|Yes| Matched[Mark as matched and<br/>link the record]
    Evidence -->|No| Missing[Mark as not found<br/>in the profile]
    Matched --> Score[Estimate the percentage.<br/>Required items count<br/>more than preferred]
    Missing --> Score
    Score --> Done([Show results<br/>Diagram 4])
    Aside --> Done

    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Exact,Semantic,Aside,Matched,Missing,Score,Partial,NoData system
    class Records,Allowed,Worked,Kind,Evidence question
    class Failed problem
    class Done success
```

**What is compared**

| Category | Career records used |
|---|---|
| Skills | Skill records |
| Education | Education records |
| Projects | Project records |
| Experience and internships | Experience records, including those with the subtype "Internship" |
| Achievements | Achievement records |

- Only information in the Career Profile is used. Resume details the user has not confirmed for the profile are not compared.
- The results are grouped by the type of record that supports the match. One requirement can appear in more than one category, for example when both a skill and a project support "Python".
- Some requirements cannot be shown by a career record, such as a location or a work permit. They are listed separately and do not affect the percentage.

**When some results are not available**

| Situation | What the user sees |
|---|---|
| No career records | The job requirements, no percentage, and an offer to add career information |
| Consent declined or withdrawn, or AI unavailable | Keyword matches only, labelled as incomplete, and no percentage |

## 4. Results and missing requirements

The user can open the record behind each match and judge it for themselves. The percentage never appears without its explanation.

```mermaid
flowchart TD
    Open([User sees<br/>the results]) --> Overall[Overall percentage,<br/>labelled as an estimate]
    Open --> Category[Matches in five<br/>separate categories]
    Open --> Missing[Requirements not found<br/>in the profile]
    Open --> Aside[Requirements a profile<br/>cannot show]
    Category --> Record[Open the career record<br/>behind a match]
    Record --> Judge([User judges the match.<br/>It cannot be corrected<br/>in the MVP])
    Aside --> Check([User checks these<br/>themselves])
    Missing --> Have{Does the user<br/>really have this?}
    Have -->|No| Leave([Leave it as missing])
    Have -->|Yes| Add[Add it to the<br/>Career Profile<br/>Flow 03, Diagram 3]
    Add --> Again([Select Re-analyze<br/>to update the results])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827

    class Open,Record,Judge,Check,Leave,Add,Again user
    class Overall,Category,Missing,Aside system
    class Have question
```

**What the results show**

| Part | Content |
|---|---|
| Job summary | Role details, skills, qualifications and keywords found in the text |
| Overall percentage | An estimate, with a clear note that it does not guarantee suitability or selection. Required items count more than preferred ones. |
| Category results | For each of the five categories, the matched requirements and the career records that support them |
| Missing requirements | Requirements that no career record supports |
| Requirements a profile cannot show | Listed for the user to check themselves |

**Wording of missing requirements**

- Say "not found in your profile", not "you do not have this". The system only knows what the user has saved.
- Suggest adding something only if the user genuinely has that knowledge or experience. Never add it for them.
- Do not suggest courses or other ways to learn a skill. Learning recommendations are outside the current scope.

Adding a record does not change the results already shown. The user selects **Re-analyze** when they want to update them.

## 5. Save a job description

Saving is optional and can happen before or after the analysis. A saved job description keeps any analysis results, so the user can return to it later or use it when tracking an application.

```mermaid
flowchart TD
    Start([User has a job<br/>description that<br/>is not saved]) --> Choice{Save it?}
    Choice -->|No| Results{Leaving unsaved<br/>results?}
    Results -->|No| Gone([Nothing is saved])
    Results -->|Yes| Warn{Warn the user.<br/>Leave anyway?}
    Warn -->|Leave| Gone
    Warn -->|Stay| Start

    Choice -->|Yes| Details[Enter role or title.<br/>Company is optional]
    Details --> Valid{Role or title and<br/>text present?}
    Valid -->|No| Fix[Show what is missing<br/>and keep typed text]
    Fix --> Details
    Valid -->|Yes| Save[Save the text, details<br/>and any results]
    Save --> Worked{Saved?}
    Worked -->|No| Error[Show error and keep<br/>the text and results]
    Error -->|Try again| Save
    Worked -->|Yes| Done([Saved. Can be reopened<br/>or used with an<br/>application])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Start,Gone,Details user
    class Save system
    class Choice,Results,Warn,Valid,Worked question
    class Fix,Error problem
    class Done success
```

| Detail | Needed to save? |
|---|---|
| Role or title | Yes. It is filled in from the analysis when available, and the user can change it. |
| Job description text | Yes |
| Company | No |

## 6. Reopen and re-analyze

Opening a saved job description shows the previous results straight away. It is never analyzed again unless the user selects **Re-analyze**.

```mermaid
flowchart TD
    Open([User opens a saved<br/>job description]) --> Before{Analyzed before?}
    Before -->|No| First([Show the text and<br/>offer to analyze it<br/>Diagram 2])
    Before -->|Yes| Show[Show previous results<br/>and the analysis date.<br/>Nothing runs again]
    Show --> Changed{Profile or job text<br/>changed since then?}
    Changed -->|Yes| Notice[Say what changed and<br/>suggest Re-analyze]
    Changed -->|No| Choice{User selects<br/>Re-analyze?}
    Notice --> Choice
    Choice -->|No| Same([Previous results stay])
    Choice -->|Yes| Run[Analyze again with the<br/>current Career Profile<br/>Diagrams 2 and 3]
    Run --> Worked{What is the outcome?}
    Worked -->|Full analysis| Done([New results replace<br/>the previous ones])
    Worked -->|Keyword-only| Old{Were the previous<br/>results also<br/>keyword-only?}
    Old -->|Yes| Done
    Old -->|No, full results| Keep[Explain that the full<br/>results are kept]
    Keep --> Same
    Worked -->|Failed| Error[Explain the problem.<br/>Previous results stay]
    Error -->|Try again| Run
    Error -->|Stop| Same

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827

    class Open,Same user
    class First,Show,Notice,Run,Keep system
    class Before,Changed,Choice,Worked,Old question
    class Error problem
    class Done success
```

- The analysis date is always shown with saved results.
- If the profile has changed since the analysis, the user is told. If a career record used as evidence was deleted, it is marked as no longer available.
- The user can edit the text of a saved job description. The previous results stay, and the user is asked to re-analyze because they describe the old text.
- A successful full analysis always replaces the previous results. No history is kept.
- Keyword-only results replace the previous ones only if those were also keyword-only. They never replace a full AI-assisted analysis.

## 7. Delete a saved job description

The user is told what will be deleted and what will stay before they confirm.

```mermaid
flowchart TD
    Choose[User selects Delete on a<br/>saved job description] --> Explain[Explain what is deleted<br/>and what stays]
    Explain --> Confirm{User confirms?}
    Confirm -->|No| Kept([Nothing changes])
    Confirm -->|Yes| Remove[Delete the job<br/>description and<br/>its results]
    Remove --> Worked{Deleted?}
    Worked -->|No| Error[Show error and<br/>offer to try again]
    Error --> Remove
    Worked -->|Yes| Done([Deleted. Applications<br/>and resume versions<br/>remain])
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
| Job description text and details | Applications linked to it, without the link |
| Its analysis results | Resume versions created for it, without the link |
| | The Career Profile |

## Requirements covered by each workflow

| Diagram | Workflow | Functional requirements | Acceptance criteria | Decisions |
|---|---|---|---|---|
| 1 | Overview | FR-10 to FR-12 | AC-04, AC-11 | JD-01, JD-02 |
| 2 | Enter and analyze | FR-10, FR-11 | AC-04, AC-12 | JD-01, JD-07, JD-08, JD-16 |
| 3 | Match with the Career Profile | FR-05, FR-12, FR-64 | AC-12 | JD-03 to JD-09, JD-11 |
| 4 | Results and missing requirements | FR-05, FR-12 | AC-04 | JD-03 to JD-06, JD-09, JD-10 |
| 5 | Save a job description | FR-10, FR-24 | None yet | JD-01, JD-14, JD-15 |
| 6 | Reopen and re-analyze | FR-11, FR-12 | AC-12 | JD-02, JD-12 to JD-14, JD-18 |
| 7 | Delete a saved job description | FR-27, FR-52 | None yet | JD-17 |

This table lists requirements already in SRS v1.5. FR-52 does not name job descriptions yet. The [SRS change proposal](../../SRS/CareerVault_SRS_v1.6_Change_Proposal.md) suggests the missing requirements and acceptance criteria.

FR-03 and NFR-01 (login and ownership checks) apply to every workflow. NFR-02 (privacy) applies especially to Diagrams 2 and 3, where text may be sent to an AI service. NFR-04 and NFR-06 (clear errors, no lost changes and visible progress) apply wherever something is analyzed, saved or deleted. NFR-05 and NFR-10 (clear labels and accessibility) apply to every page. NFR-11 (AI results are labelled as suggestions) applies to Diagrams 2 to 6.

## Business rules

### Confirmed

These rules were already in the SRS before this flow was designed.

| # | Rule | Diagram | SRS |
|---|---|---|---|
| 1 | Users can only see and use their own records. | All | FR-03, NFR-01, AC-11 |
| 2 | Users can paste or type a job description. | 2 | FR-10 |
| 3 | The analysis identifies role details, skills, qualifications and keywords. | 2 | FR-11, AC-04 |
| 4 | Requirements are compared with the user's saved career information to find matches and gaps. | 3, 4 | FR-12 |
| 5 | AI results are labelled as suggestions and can be reviewed by the user. | 2, 3, 4 | NFR-11, Section 2.4 |
| 6 | The system must not invent skills, qualifications or experience. | 3 | Section 2.4 |
| 7 | Unconfirmed resume details stay out of the Career Profile, so they are not matched. | 3 | FR-64 |
| 8 | If AI fails, the user sees a clear error and can try again. | 2, 3, 6 | AC-12, Section 4.4 |
| 9 | ATS scores, interviews and job offers are never guaranteed. | 4 | Sections 2.4 and 8.3 |
| 10 | Users can delete their own records. | 7 | FR-27 |

### Approved decisions

The last column shows where each decision would go in the SRS. FR-79 to FR-89 and OD-16 are suggested numbers from the [SRS change proposal](../../SRS/CareerVault_SRS_v1.6_Change_Proposal.md). They are not in SRS v1.5.

| ID | Decision | Reason | Diagram | Proposed SRS |
|---|---|---|---|---|
| JD-01 | Users can analyze a job description without saving it, or save it for future reference and application tracking. | A quick check should not leave data the user did not want to keep. | 1, 2, 5 | FR-10, FR-79 |
| JD-02 | Reopening a saved job description shows the previous results. A **Re-analyze** button runs a new analysis. Opening never does. | Results do not change unexpectedly, and AI is used only when the user asks. | 1, 6 | FR-80 |
| JD-03 | Requirements are compared with skills, education, projects, experience and internships, and achievements. Results are shown separately by category. | A skill may be shown by a project or internship and not only by the skills list. | 3, 4 | FR-12 |
| JD-04 | Matching combines exact keywords, AI-based semantic matching and evidence from saved records. Each match names the career records that support it. | Keywords alone miss different wording. Evidence lets the user check each match. | 3, 4 | FR-12, FR-83 |
| JD-05 | An indicative overall percentage is shown with the category results. It is clearly described as an estimate, not a guarantee of suitability or selection. | Gives a quick overview without promising an outcome. | 3, 4 | FR-84 |
| JD-06 | Requirements with no supporting information are shown as missing. Users are asked to add them only if they genuinely have the knowledge or experience. Learning recommendations are out of scope. | Helps users complete their profile honestly. | 3, 4 | FR-85 |
| JD-07 | Explain what is sent to external AI and why, and get explicit consent first. Ask once for job analysis and let the user withdraw it. Send only information necessary for the analysis, and leave out unnecessary personal and contact details. | Career records are personal information, so as little as possible should leave CareerVault. | 2, 3 | FR-81 |
| JD-08 | If AI is unavailable or declined, show keyword matches alone, labelled as incomplete and without a percentage. | Saying no, or an AI failure, should not block the user. | 2, 3 | FR-11, FR-82 |
| JD-09 | Required items count more than preferred ones in the percentage. Requirements a profile cannot show, such as location or a work permit, are listed separately and not counted. The exact method is set during technical design. | A missing essential matters more than a missing extra. | 3, 4 | FR-11, FR-84 |
| JD-10 | Users cannot correct a wrong match in the MVP. They can open the evidence and ignore the match. | Keeps the first version simple. | 4 | Section 8.3 |
| JD-11 | If the user has no career records, show the job requirements without a percentage and offer to add career information. | A 0% score would say nothing useful. | 3 | FR-86 |
| JD-12 | Show the analysis date, and tell the user if the profile has changed since. Mark deleted evidence as no longer available. | Old results should not look current. | 6 | FR-87 |
| JD-13 | Re-analyzing replaces the previous results, but only after the new analysis succeeds. JD-18 covers keyword-only results. | A failed attempt never loses useful results. | 6 | FR-80 |
| JD-14 | Role or title and the job description text are required to save. Company is optional. The text can be edited later, with a request to re-analyze, and can be saved before it is analyzed. | Quick to save and easy to recognize. | 5, 6 | FR-79, FR-87 |
| JD-15 | Warn the user before they leave results they have not saved. | An unsaved analysis cannot be recovered. | 5 | FR-88 |
| JD-16 | A job description must be within a shortest and longest length. The limits are set during technical design. | They depend on the AI service chosen. | 2 | FR-10, OD-16 |
| JD-17 | Confirm before deleting a saved job description. Applications and resume versions stay, and only their link to it is removed. | Users may need a record of what they applied for. | 7 | FR-52, FR-89 |
| JD-18 | Keyword-only results from a re-analysis replace saved results only if those were also keyword-only. They never overwrite a full AI-assisted analysis. | A less complete result should not remove a better one. | 6 | FR-80 |

## Open decisions

| ID | Question | Affects | Recommendation |
|---|---|---|---|
| OD-06 | What retention and backup policy applies after a user deletes something? Already listed in the SRS. | Diagram 7 | Decide during technical design. |

### Left for later design

- The exact way to calculate the percentage (JD-09).
- The shortest and longest text accepted (JD-16).
- How much of the job summary and missing requirements can be shown without external AI (JD-08).
- AI consent for resume tailoring, when that flow is designed.
