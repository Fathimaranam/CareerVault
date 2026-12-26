-- CreateEnum
CREATE TYPE "certificate_category" AS ENUM ('COURSE', 'WORKSHOP', 'INTERNSHIP', 'COMPETITION', 'ACHIEVEMENT', 'CONFERENCE', 'VOLUNTEERING', 'OTHER');

-- CreateTable
CREATE TABLE "certificate" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "category" "certificate_category" NOT NULL,
    "issuer" TEXT,
    "issueDate" DATE,
    "issueDatePrecision" "date_precision",
    "academicYear" SMALLINT,
    "semester" SMALLINT,
    "originalFileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "certificate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificate_collection" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "certificate_collection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_membership" (
    "collectionId" UUID NOT NULL,
    "certificateId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "collection_membership_pkey" PRIMARY KEY ("collectionId","certificateId")
);

-- CreateIndex
CREATE UNIQUE INDEX "certificate_storageKey_key" ON "certificate"("storageKey");

-- CreateIndex
CREATE INDEX "certificate_userId_sha256_idx" ON "certificate"("userId", "sha256");

-- CreateIndex
CREATE UNIQUE INDEX "certificate_id_userId_key" ON "certificate"("id", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "certificate_collection_userId_normalizedName_key" ON "certificate_collection"("userId", "normalizedName");

-- CreateIndex
CREATE UNIQUE INDEX "certificate_collection_id_userId_key" ON "certificate_collection"("id", "userId");

-- CreateIndex
CREATE INDEX "collection_membership_certificateId_idx" ON "collection_membership"("certificateId");

-- AddForeignKey
ALTER TABLE "certificate" ADD CONSTRAINT "certificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificate_collection" ADD CONSTRAINT "certificate_collection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_membership" ADD CONSTRAINT "collection_membership_collectionId_userId_fkey" FOREIGN KEY ("collectionId", "userId") REFERENCES "certificate_collection"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_membership" ADD CONSTRAINT "collection_membership_certificateId_userId_fkey" FOREIGN KEY ("certificateId", "userId") REFERENCES "certificate"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Rules added by hand because the Prisma schema cannot express them.
--
-- The two date rules are the same as for "achievement" in the first migration.
-- Empty optional values pass every rule.
-- ---------------------------------------------------------------------------

ALTER TABLE "certificate"
    ADD CONSTRAINT "certificate_issueDate_has_precision" CHECK (
        ("issueDate" IS NULL) = ("issueDatePrecision" IS NULL)
    ),
    ADD CONSTRAINT "certificate_issueDate_matches_precision" CHECK (
        CASE "issueDatePrecision"
            WHEN 'MONTH' THEN EXTRACT(DAY FROM "issueDate") = 1
            WHEN 'YEAR' THEN EXTRACT(DOY FROM "issueDate") = 1
            ELSE TRUE
        END
    ),
    -- Only catches impossible values. The page decides which years to offer.
    ADD CONSTRAINT "certificate_academicYear_is_a_year" CHECK (
        "academicYear" BETWEEN 1900 AND 2200
    ),
    ADD CONSTRAINT "certificate_semester_1_to_8" CHECK (
        "semester" BETWEEN 1 AND 8
    ),
    ADD CONSTRAINT "certificate_sizeBytes_positive" CHECK (
        "sizeBytes" > 0
    ),
    ADD CONSTRAINT "certificate_sha256_format" CHECK (
        "sha256" ~ '^[0-9a-f]{64}$'
    );
