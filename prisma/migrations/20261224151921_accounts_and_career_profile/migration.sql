-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "date_precision" AS ENUM ('DAY', 'MONTH', 'YEAR');

-- CreateEnum
CREATE TYPE "source_type" AS ENUM ('MANUAL', 'CERTIFICATE', 'RESUME');

-- CreateEnum
CREATE TYPE "experience_subtype" AS ENUM ('INTERNSHIP');

-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" UUID NOT NULL,
    "providerId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "password" TEXT,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMPTZ(3),
    "refreshTokenExpiresAt" TIMESTAMPTZ(3),
    "scope" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" UUID NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_profile" (
    "userId" UUID NOT NULL,
    "fullName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "phone" TEXT,
    "location" TEXT,
    "links" TEXT[],
    "summary" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "career_profile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "education" (
    "id" UUID NOT NULL,
    "institution" TEXT NOT NULL,
    "qualification" TEXT NOT NULL,
    "fieldOfStudy" TEXT,
    "startDate" DATE,
    "startDatePrecision" "date_precision",
    "endDate" DATE,
    "endDatePrecision" "date_precision",
    "grade" TEXT,
    "sourceType" "source_type" NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "sourceType" "source_type" NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "technologies" TEXT[],
    "link" TEXT,
    "startDate" DATE,
    "startDatePrecision" "date_precision",
    "endDate" DATE,
    "endDatePrecision" "date_precision",
    "sourceType" "source_type" NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experience" (
    "id" UUID NOT NULL,
    "organization" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "subtype" "experience_subtype",
    "startDate" DATE NOT NULL,
    "startDatePrecision" "date_precision" NOT NULL,
    "endDate" DATE,
    "endDatePrecision" "date_precision",
    "location" TEXT,
    "description" TEXT,
    "sourceType" "source_type" NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievement" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "issuer" TEXT,
    "date" DATE,
    "datePrecision" "date_precision",
    "description" TEXT,
    "sourceType" "source_type" NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "achievement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "account_providerId_accountId_key" ON "account"("providerId", "accountId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "education_userId_idx" ON "education"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "skill_userId_normalizedName_key" ON "skill"("userId", "normalizedName");

-- CreateIndex
CREATE INDEX "project_userId_idx" ON "project"("userId");

-- CreateIndex
CREATE INDEX "experience_userId_idx" ON "experience"("userId");

-- CreateIndex
CREATE INDEX "achievement_userId_idx" ON "achievement"("userId");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_profile" ADD CONSTRAINT "career_profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "education" ADD CONSTRAINT "education_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill" ADD CONSTRAINT "skill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project" ADD CONSTRAINT "project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experience" ADD CONSTRAINT "experience_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievement" ADD CONSTRAINT "achievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Date rules, added by hand because the Prisma schema cannot express them.
--
--   has_precision         A date and its precision are both set or both empty.
--   matches_precision     Start dates and single dates are the first day of
--                         their month or year. End dates are the last day.
--   end_not_before_start  The end date is not before the start date (FR-65).
--                         If either date is empty, the rule does not apply.
-- ---------------------------------------------------------------------------

ALTER TABLE "education"
    ADD CONSTRAINT "education_startDate_has_precision" CHECK (
        ("startDate" IS NULL) = ("startDatePrecision" IS NULL)
    ),
    ADD CONSTRAINT "education_endDate_has_precision" CHECK (
        ("endDate" IS NULL) = ("endDatePrecision" IS NULL)
    ),
    ADD CONSTRAINT "education_startDate_matches_precision" CHECK (
        CASE "startDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "startDate") = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "startDate") = 1
            ELSE TRUE
        END
    ),
    ADD CONSTRAINT "education_endDate_matches_precision" CHECK (
        CASE "endDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "endDate" + 1) = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "endDate" + 1) = 1
            ELSE TRUE
        END
    ),
    ADD CONSTRAINT "education_end_not_before_start" CHECK (
        "endDate" >= "startDate"
    );

ALTER TABLE "project"
    ADD CONSTRAINT "project_startDate_has_precision" CHECK (
        ("startDate" IS NULL) = ("startDatePrecision" IS NULL)
    ),
    ADD CONSTRAINT "project_endDate_has_precision" CHECK (
        ("endDate" IS NULL) = ("endDatePrecision" IS NULL)
    ),
    ADD CONSTRAINT "project_startDate_matches_precision" CHECK (
        CASE "startDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "startDate") = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "startDate") = 1
            ELSE TRUE
        END
    ),
    ADD CONSTRAINT "project_endDate_matches_precision" CHECK (
        CASE "endDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "endDate" + 1) = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "endDate" + 1) = 1
            ELSE TRUE
        END
    ),
    ADD CONSTRAINT "project_end_not_before_start" CHECK (
        "endDate" >= "startDate"
    );

-- The start date and its precision are required columns, so they need no pair rule.
ALTER TABLE "experience"
    ADD CONSTRAINT "experience_endDate_has_precision" CHECK (
        ("endDate" IS NULL) = ("endDatePrecision" IS NULL)
    ),
    ADD CONSTRAINT "experience_startDate_matches_precision" CHECK (
        CASE "startDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "startDate") = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "startDate") = 1
            ELSE TRUE
        END
    ),
    ADD CONSTRAINT "experience_endDate_matches_precision" CHECK (
        CASE "endDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "endDate" + 1) = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "endDate" + 1) = 1
            ELSE TRUE
        END
    ),
    ADD CONSTRAINT "experience_end_not_before_start" CHECK (
        "endDate" >= "startDate"
    );

ALTER TABLE "achievement"
    ADD CONSTRAINT "achievement_date_has_precision" CHECK (
        ("date" IS NULL) = ("datePrecision" IS NULL)
    ),
    ADD CONSTRAINT "achievement_date_matches_precision" CHECK (
        CASE "datePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "date") = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "date") = 1
            ELSE TRUE
        END
    );
