-- AlterTable
ALTER TABLE "Video" ADD COLUMN     "publicallyAvailable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "publicallyAvailableUntil" TIMESTAMP(3);
