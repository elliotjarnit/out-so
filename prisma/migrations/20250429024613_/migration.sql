-- DropForeignKey
ALTER TABLE "Video" DROP CONSTRAINT "Video_userId_fkey";

-- DropForeignKey
ALTER TABLE "VideoRemoteLocation" DROP CONSTRAINT "VideoRemoteLocation_providerId_fkey";

-- DropForeignKey
ALTER TABLE "VideoRemoteLocation" DROP CONSTRAINT "VideoRemoteLocation_videoId_fkey";

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoRemoteLocation" ADD CONSTRAINT "VideoRemoteLocation_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoRemoteLocation" ADD CONSTRAINT "VideoRemoteLocation_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE CASCADE ON UPDATE CASCADE;
