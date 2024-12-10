/*
  Warnings:

  - You are about to drop the column `accessToken` on the `UserCredential` table. All the data in the column will be lost.
  - You are about to drop the column `accessTokenExpiresAt` on the `UserCredential` table. All the data in the column will be lost.
  - You are about to drop the column `refreshToken` on the `UserCredential` table. All the data in the column will be lost.
  - You are about to drop the column `refreshTokenExpiresAt` on the `UserCredential` table. All the data in the column will be lost.
  - You are about to drop the column `scope` on the `UserCredential` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserCredential" DROP COLUMN "accessToken",
DROP COLUMN "accessTokenExpiresAt",
DROP COLUMN "refreshToken",
DROP COLUMN "refreshTokenExpiresAt",
DROP COLUMN "scope";
