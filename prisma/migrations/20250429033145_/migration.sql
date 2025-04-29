-- AlterTable
ALTER TABLE "Video" ADD COLUMN     "originalProviderId" TEXT,
ADD COLUMN     "platformIds" TEXT[],
ADD COLUMN     "uploadedTo" JSONB[];

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_originalProviderId_fkey" FOREIGN KEY ("originalProviderId") REFERENCES "Provider"("id") ON DELETE SET NULL ON UPDATE CASCADE;
