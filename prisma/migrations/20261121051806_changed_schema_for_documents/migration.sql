/*
  Warnings:

  - You are about to drop the `Certificate` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('OFFER_LETTER', 'CERTIFICATE');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('PENDING', 'PROCESSING', 'GENERATED', 'FAILED');

-- DropForeignKey
ALTER TABLE "Certificate" DROP CONSTRAINT "Certificate_programId_fkey";

-- DropForeignKey
ALTER TABLE "Certificate" DROP CONSTRAINT "Certificate_userId_fkey";

-- DropTable
DROP TABLE "Certificate";

-- CreateTable
CREATE TABLE "EnrollmentDocument" (
    "id" SERIAL NOT NULL,
    "certId" UUID NOT NULL,
    "enrollmentId" INTEGER NOT NULL,
    "type" "DocumentType" NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'PENDING',
    "recipientName" TEXT NOT NULL,
    "programTitle" TEXT NOT NULL,
    "s3Key" TEXT,
    "fileName" TEXT,
    "contentType" TEXT DEFAULT 'application/pdf',
    "fileSize" INTEGER,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "generatedAt" TIMESTAMP(3),
    "revoked" BOOLEAN NOT NULL DEFAULT false,
    "revokedAt" TIMESTAMP(3),
    "revokedReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnrollmentDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EnrollmentDocument_certId_key" ON "EnrollmentDocument"("certId");

-- CreateIndex
CREATE UNIQUE INDEX "EnrollmentDocument_s3Key_key" ON "EnrollmentDocument"("s3Key");

-- CreateIndex
CREATE INDEX "EnrollmentDocument_status_createdAt_idx" ON "EnrollmentDocument"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "EnrollmentDocument_enrollmentId_type_key" ON "EnrollmentDocument"("enrollmentId", "type");

-- AddForeignKey
ALTER TABLE "EnrollmentDocument" ADD CONSTRAINT "EnrollmentDocument_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
