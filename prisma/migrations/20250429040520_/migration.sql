/*
  Warnings:

  - You are about to drop the column `originalProviderId` on the `Video` table. All the data in the column will be lost.
  - You are about to drop the column `platformIds` on the `Video` table. All the data in the column will be lost.
  - You are about to drop the column `uploadedTo` on the `Video` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Video" DROP CONSTRAINT "Video_originalProviderId_fkey";

-- AlterTable
ALTER TABLE "Video" DROP COLUMN "originalProviderId",
DROP COLUMN "platformIds",
DROP COLUMN "uploadedTo";
