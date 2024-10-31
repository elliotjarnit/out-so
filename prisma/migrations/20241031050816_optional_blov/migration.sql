/*
  Warnings:

  - Changed the type of `uploadedTo` on the `Video` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Video" ALTER COLUMN "blobLocation" DROP NOT NULL,
DROP COLUMN "uploadedTo",
ADD COLUMN     "uploadedTo" JSONB NOT NULL;
