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
- Export resumes as PDF, DOCX and LaTeX source code.
- Track internship and job applications.

The initial product targets individual users. The architecture should allow potential future expansion to colleges and placement cells.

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
- docs/user-flows/
- docs/architecture/
- docs/database/
- docs/development-log/

The finalized SRS Version 1.0 is the initial requirements baseline.

If implementation requires changing an established requirement, explain the reason and request approval before changing the scope.

## 4. Proposed Technology Stack

The currently proposed stack is:

- Frontend: Next.js
- Programming language: TypeScript
- Styling: Tailwind CSS
- Database: PostgreSQL
- ORM: Prisma
- Authentication: Auth.js
- File storage: Cloudinary or S3-compatible storage
- AI integration: Claude API
- Deployment: Vercel

These choices are proposed, not automatically approved implementation decisions.

Discuss and finalize the technical architecture before introducing the relevant dependencies.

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

## 8. AI Integration Rules

CareerVault must never invent a user's qualifications, skills, work experience or achievements.

AI-generated information must be based on user-provided or verified career information.

Certificate uploads must not automatically trigger AI extraction.

AI extraction is optional and should occur only when the user requests it.

Extracted information must remain distinguishable from user-verified information.

Users must be able to review generated resume content before exporting it.

## 9. Certificate Repository Rules

The Certificate Repository is primarily a document storage and retrieval system.

Users must be able to:
- Upload certificates.
- Categorize certificates.
- Organize them by academic year and semester.
- Create custom collections.
- Search and filter certificates.
- Preview and download individual certificates.
- Download multiple selected certificates as a ZIP.

AI-based information extraction is optional.

Original uploaded files must be preserved independently of extracted metadata.

## 10. Resume Studio Rules

Resume Studio must support:

1. Tailoring an existing uploaded resume.
2. Generating a completely new resume using Career Vault information.
3. AI-assisted content regeneration.
4. Manual content editing.
5. Multiple saved resume versions.
6. PDF export.
7. DOCX export.
8. LaTeX source-code export.

Users must be able to select relevant career information before generating a resume.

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

The project is currently in the system design and development-environment setup phase.

Completed:
- Initial SRS Version 1.0.
- Product scope and target audience definition.
- Initial Career Vault requirements.
- Initial Resume Studio requirements.
- GitHub repository creation.
- Claude Code extension installation.
- Local repository cloning.
- Git remote configuration.

Pending:
- Finalize all user flows.
- Finalize system architecture.
- Design database schema and ER diagram.
- Finalize API requirements.
- Create UI/UX wireframes.
- Initialize the application.

## 13. Important Restrictions

Until the developer explicitly approves moving into implementation:

- Do not initialize the Next.js application.
- Do not install dependencies.
- Do not generate application components.
- Do not modify the database or project architecture.
- Do not create large amounts of application code.

First help establish the documentation and design foundation.

The overall objective is to build a complete, maintainable and deployable product while ensuring the developer understands the engineering decisions and implementation.