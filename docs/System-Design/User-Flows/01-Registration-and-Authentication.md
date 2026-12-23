# User Flow 01 – Registration and Authentication

| Field | Details |
|---|---|
| Status | Rules approved; time and attempt limits still open (AUTH-04) |
| Requirements baseline | [SRS v1.2](../../SRS/CareerVault_SRS_v1.2.md) |
| Related requirements | FR-01 to FR-03, FR-33 to FR-46, NFR-01, NFR-02, NFR-04, NFR-05, AC-01, AC-21 to AC-34 |
| Not covered | Logout, account settings and account deletion |

This document shows how a visitor creates an account, logs in, and recovers when something goes wrong.

**Two terms to know**

- **Authentication** means proving who you are.
- A **session** is how the system remembers that you are logged in as you move between pages.

## How to read the diagrams

| Colour | Meaning |
|---|---|
| Blue | A page the user sees or something the user does |
| Grey | Something the system does |
| Yellow diamond | A question that decides the next step |
| Red | A problem, with a way to recover |
| Green | Success |

## 1. Overview

Registration and login are separate paths. Both lead to the dashboard, but email users must verify their address first. New users do not have to complete their profile before opening the dashboard; they see a prompt there instead.

```mermaid
flowchart TD
    Start([Visitor opens CareerVault]) --> Want{New or returning?}

    Want -->|New| RegHow{Register how?}
    Want -->|Returning| LogHow{Log in how?}

    RegHow -->|Email and password| Register[Fill in registration form<br/>Diagram 2]
    RegHow -->|Google| Google[Sign in with Google<br/>Diagram 4]
    LogHow -->|Google| Google
    LogHow -->|Email and password| Login[Log in with email<br/>Diagram 3]

    Register --> Verify[Verify email address<br/>Diagram 2]
    Verify --> Login
    Login -->|Email not verified| Verify
    Login -->|Forgot password| Reset[Reset password<br/>Diagram 5]
    Reset --> Login

    Login -->|Success| Dashboard([Dashboard<br/>Shows a prompt if the<br/>profile is incomplete])
    Google -->|Success| Dashboard
    Google -->|Has password account| Login

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Start,Register,Google,Login,Verify,Reset user
    class Want,RegHow,LogHow question
    class Dashboard success
```

## 2. Registration with email and password

The account is created as **unverified**. It becomes usable only after the user opens the link sent to their email. If the email already has an account, the system says so and never creates a second one. Opening the link does not log the user in; they log in themselves.

```mermaid
flowchart TD
    Form[User fills in<br/>registration form] --> Valid{Details valid?}
    Valid -->|No| FormError[Show what to fix]
    FormError --> Form

    Valid -->|Yes| Limit{Too many<br/>attempts?}
    Limit -->|Yes| Wait[Ask user to wait<br/>and try again later]
    Limit -->|No| Exists{Email already<br/>registered?}
    Exists -->|Yes| Duplicate[Explain that an account<br/>already uses this email]
    Duplicate --> GoLogin([Log in<br/>Diagram 3 or 4])
    Duplicate --> GoReset([Reset password<br/>Diagram 5])

    Exists -->|No| Create[Create account<br/>as unverified]
    Create --> Send[Send verification link<br/>that expires]
    Send --> Sent{Email sent?}
    Sent -->|No| SendError[Show error and<br/>offer to try again]
    SendError --> Resend

    Sent -->|Yes| Check[Check your email page]
    Check -->|No email arrived| Resend[User requests a new<br/>verification email]
    Resend --> Send

    Check -->|User opens link| Link{Is the link valid?}
    Link -->|Expired or invalid| LinkError[Explain that the link<br/>no longer works]
    LinkError --> Resend
    Link -->|Yes| Verified[Mark email as verified]
    Verified --> LoginPage([User logs in<br/>Diagram 3])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Form,Check,Resend,GoLogin,GoReset user
    class Create,Send,Verified system
    class Valid,Limit,Exists,Sent,Link question
    class FormError,Wait,Duplicate,SendError,LinkError problem
    class LoginPage success
```

## 3. Login with email and password

The system asks two questions in order: are the details correct, and is the email verified? The order matters: only someone who knows the correct password is told that the email is not verified.

```mermaid
flowchart TD
    Form[User enters email<br/>and password] --> Works{Could the system<br/>check the details?}
    Works -->|No| SystemError[Show a clear error<br/>and offer to try again]
    SystemError --> Form

    Works -->|Yes| Correct{Email and<br/>password correct?}
    Correct -->|No| Invalid[Show: email or<br/>password is incorrect]
    Invalid -->|Try again| Form
    Invalid -->|Forgot password| Reset([Reset password<br/>Diagram 5])

    Correct -->|Yes| Verified{Email verified?}
    Verified -->|No| Blocked[Block dashboard and ask<br/>user to verify email]
    Blocked --> Resend([Open link or request a<br/>new one, Diagram 2])

    Verified -->|Yes| Session[Start session]
    Session --> Dashboard([Dashboard<br/>Shows a prompt if the<br/>profile is incomplete])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Form,Reset,Resend user
    class Session system
    class Works,Correct,Verified question
    class SystemError,Invalid,Blocked problem
    class Dashboard success
```

## 4. Google sign-in

The same button works for new and returning users. The user enters their Google password on Google's page, so CareerVault never sees it. If the email already belongs to a password account, CareerVault does not join the two or create a second account.

```mermaid
flowchart TD
    Click[User selects<br/>Continue with Google] --> GooglePage[User signs in on<br/>Google's own page]
    GooglePage --> Result{What did<br/>Google return?}

    Result -->|User cancelled| Cancelled[Explain that sign-in<br/>was cancelled]
    Result -->|Error| GoogleError[Explain that Google<br/>sign-in failed]
    Cancelled --> Options([Try again, or use<br/>email and password])
    GoogleError --> Options

    Result -->|Success| Known{Used Google with<br/>CareerVault before?}
    Known -->|Yes| Session[Start session]

    Known -->|No| SameEmail{Email already used by a<br/>password account?}
    SameEmail -->|No| Create[Create account, with no<br/>extra email verification]
    Create --> Session
    SameEmail -->|Yes| HasPassword[Explain that this email<br/>has a password account]
    HasPassword --> PasswordLogin([Log in with password<br/>Diagram 3])

    Session --> Dashboard([Dashboard<br/>Shows a prompt if the<br/>profile is incomplete])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Click,GooglePage,Options,PasswordLogin user
    class Create,Session system
    class Result,Known,SameEmail question
    class Cancelled,GoogleError,HasPassword problem
    class Dashboard success
```

## 5. Forgot password and password reset

The system shows the same message whether or not the account exists. This keeps the form from confirming who has an account. Registration does confirm it, which is an approved trade-off for clarity, so repeated attempts there are limited.

If the reset email cannot be sent, the message stays the same, because an error shown only for real accounts would reveal them. Resetting a password does not verify an email address, so an unverified user must still verify it (Diagram 3).

```mermaid
flowchart TD
    Forgot[User enters email on<br/>forgot-password page] --> Account{Password account<br/>exists?}
    Account -->|Yes| Send[Send reset link that<br/>expires and works once]
    Account -->|No| Nothing[Send no reset link]
    Send --> Message[Show the same message:<br/>if an account exists,<br/>we have sent a link]
    Nothing --> Message

    Message -->|User opens link| Link{Is the link valid?}
    Message -->|No email arrived| Forgot
    Link -->|Expired, used or invalid| LinkError[Explain that the link<br/>no longer works]
    LinkError -->|Request a new link| Forgot

    Link -->|Yes| NewPassword[User enters<br/>new password]
    NewPassword --> Valid{Password<br/>acceptable?}
    Valid -->|No| PasswordError[Show what to fix]
    PasswordError --> NewPassword
    Valid -->|Yes| Save[Save new password and<br/>disable the link]
    Save --> LoginPage([User logs in<br/>Diagram 3])

    classDef user fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef system fill:#f3f4f6,stroke:#6b7280,color:#111827
    classDef question fill:#fef3c7,stroke:#d97706,color:#111827
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827
    class Forgot,Message,NewPassword user
    class Send,Nothing,Save system
    class Account,Link,Valid question
    class LinkError,PasswordError problem
    class LoginPage success
```

## Business rules

### Confirmed

| # | Rule | Diagram |
|---|---|---|
| 1 | Users can sign in with email and password or with Google. | 1 |
| 2 | Email/password registration requires email verification. | 2 |
| 3 | Unverified email accounts cannot access the dashboard. | 3 |
| 4 | Users can request a new verification email. | 2, 3 |
| 5 | Verification links expire. | 2 |
| 6 | Users can reset a forgotten password. | 5 |
| 7 | Google sign-in happens through Google's own authentication process. | 4 |
| 8 | Invalid credentials, duplicate registration, cancelled Google sign-in and other errors each show a clear message and a way to recover. | 2 to 5 |
| 9 | Successful authentication takes the user to the dashboard. | 3, 4 |

If CareerVault itself fails at any step, it shows a clear error and lets the user try again without losing what they typed, except passwords (NFR-04). Only Diagram 3 draws this path, to keep the others readable.

### Approved decisions

| ID | Decision | Reason | Diagram | SRS |
|---|---|---|---|---|
| AUTH-01 | If a Google email already has a password account, ask the user to log in with that account. Never merge accounts automatically or create a duplicate. | Joining accounts without a password check could give the wrong person access. | 1, 4 | FR-40 |
| AUTH-02 | Tell the user when an email is already registered, offer login or password reset, and limit repeated attempts. | Clear for real users, while limits make it harder to test many emails. | 2 | FR-41 |
| AUTH-03 | Go to the dashboard after authentication and prompt the user to complete their Career Profile. Never force it. | Users can look around first and add details when ready. | 1, 3, 4 | FR-42 |
| AUTH-05 | After verifying their email or resetting their password, the user logs in manually. | Opening an emailed link alone does not grant access. | 2, 5 | FR-44 |
| AUTH-06 | A failed login never says whether the email or the password was wrong. | Avoids confirming to a stranger that an account exists. | 3 | FR-43 |
| AUTH-07 | Password reset links expire and work only once. | An old email cannot be used to take over an account. | 5 | FR-45 |
| AUTH-08 | Resetting a password does not count as email verification. | Keeps verification as one separate, clear step. | 3, 5 | FR-34 |
| AUTH-09 | Google users do not need separate CareerVault email verification. | They have already signed in through Google. | 4 | FR-38 |
| AUTH-10 | The forgot-password page shows the same message whether or not the account exists. | Avoids confirming to a stranger that an account exists. | 5 | FR-46 |

## Open decisions

| ID | Question | Recommendation |
|---|---|---|
| AUTH-04 | How long do links last, what are the password rules, and how many attempts are allowed? | Decide during technical design (OD-07 in the SRS). |
