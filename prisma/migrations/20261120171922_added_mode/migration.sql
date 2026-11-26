-- CreateEnum
CREATE TYPE "ProgramMode" AS ENUM ('ONLINE', 'OFFLINE', 'HYBRID');

-- CreateEnum
CREATE TYPE "ProgramCategory" AS ENUM ('Engineering', 'Management', 'Commerce', 'General');

-- AlterTable
ALTER TABLE "Program" ADD COLUMN     "category" "ProgramCategory" NOT NULL DEFAULT 'Engineering',
ADD COLUMN     "mode" "ProgramMode" NOT NULL DEFAULT 'ONLINE';
