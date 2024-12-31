-- DropForeignKey
ALTER TABLE "Video" DROP CONSTRAINT "Video_originalProviderId_fkey";

-- AlterTable
ALTER TABLE "Video" ALTER COLUMN "originalProviderId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_originalProviderId_fkey" FOREIGN KEY ("originalProviderId") REFERENCES "Provider"("id") ON DELETE SET NULL ON UPDATE CASCADE;
