/*
  Warnings:

  - You are about to drop the column `imageHeight` on the `Image` table. All the data in the column will be lost.
  - You are about to drop the column `imageSize` on the `Image` table. All the data in the column will be lost.
  - You are about to drop the column `imageWidth` on the `Image` table. All the data in the column will be lost.
  - Added the required column `height` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `size` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `width` to the `Image` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Image" DROP COLUMN "imageHeight",
DROP COLUMN "imageSize",
DROP COLUMN "imageWidth",
ADD COLUMN     "height" INTEGER NOT NULL,
ADD COLUMN     "size" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "width" INTEGER NOT NULL;
