/*
  Warnings:

  - You are about to drop the column `plan` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `stripePriceId` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `stripeSubscription` on the `user` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "user_stripeCustomerId_key";

-- AlterTable
ALTER TABLE "session" ADD COLUMN     "lastLogin" TIMESTAMP(3),
ADD COLUMN     "location" TEXT;

-- AlterTable
ALTER TABLE "user" DROP COLUMN "plan",
DROP COLUMN "stripePriceId",
DROP COLUMN "stripeSubscription";

-- CreateTable
CREATE TABLE "subscription" (
    "id" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "referenceId" TEXT NOT NULL,
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "status" TEXT,
    "periodStart" TIMESTAMP(3),
    "periodEnd" TIMESTAMP(3),
    "cancelAtPeriodEnd" BOOLEAN,
    "seats" INTEGER,

    CONSTRAINT "subscription_pkey" PRIMARY KEY ("id")
);
