/*
  Warnings:

  - Changed the type of `certId` on the `Certificate` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Certificate" DROP COLUMN "certId",
ADD COLUMN     "certId" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_certId_key" ON "Certificate"("certId");
