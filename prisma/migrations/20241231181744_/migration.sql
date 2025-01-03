/*
  Warnings:

  - A unique constraint covering the columns `[link]` on the table `Image` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `imageHeight` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `imageSize` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `imageWidth` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `link` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `Image` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ImageType" AS ENUM ('THUMBNAIL', 'PFP');

-- AlterTable
ALTER TABLE "Image" ADD COLUMN     "imageHeight" INTEGER NOT NULL,
ADD COLUMN     "imageSize" INTEGER NOT NULL,
ADD COLUMN     "imageWidth" INTEGER NOT NULL,
ADD COLUMN     "link" TEXT NOT NULL,
ADD COLUMN     "type" "ImageType" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Image_link_key" ON "Image"("link");
