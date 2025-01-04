-- CreateEnum
CREATE TYPE "VideoForm" AS ENUM ('SHORT', 'LONG');

-- AlterTable
ALTER TABLE "Video" ADD COLUMN     "form" "VideoForm" NOT NULL DEFAULT 'LONG';
