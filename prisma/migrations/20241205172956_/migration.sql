/*
  Warnings:

  - Changed the type of `type` on the `Provider` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `originalProviderId` to the `Video` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ProviderType" AS ENUM ('YOUTUBE', 'TIKTOK', 'INSTAGRAM');

-- AlterTable
ALTER TABLE "Provider" DROP COLUMN "type",
ADD COLUMN     "type" "ProviderType" NOT NULL;

-- AlterTable
ALTER TABLE "Video" ADD COLUMN     "originalProviderId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_originalProviderId_fkey" FOREIGN KEY ("originalProviderId") REFERENCES "Provider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
