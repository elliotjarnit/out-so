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

-- CreateTable
CREATE TABLE "VideoRemoteLocation" (
    "id" TEXT NOT NULL,
    "platformId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "videoId" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "thumbnail" TEXT,
    "privacyStatus" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "form" "VideoForm" NOT NULL,
    "extraData" JSONB NOT NULL,
    "isOriginalLocation" BOOLEAN NOT NULL,
    "wasImported" BOOLEAN NOT NULL,
    "originallyUploadedAt" TIMESTAMP(3) NOT NULL,
    "lastSynced" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastPushedToRemote" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VideoRemoteLocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VideoRemoteLocation_platformId_key" ON "VideoRemoteLocation"("platformId");

-- AddForeignKey
ALTER TABLE "VideoRemoteLocation" ADD CONSTRAINT "VideoRemoteLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoRemoteLocation" ADD CONSTRAINT "VideoRemoteLocation_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoRemoteLocation" ADD CONSTRAINT "VideoRemoteLocation_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
