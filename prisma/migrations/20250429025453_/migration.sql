-- AlterTable
ALTER TABLE "Provider" ADD COLUMN     "followerCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "followerCountUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "videoCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "videoCountUpdatedAt" TIMESTAMP(3);
