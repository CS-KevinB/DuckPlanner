/*
  Warnings:

  - You are about to drop the column `eventId` on the `rideshare` table. All the data in the column will be lost.
  - Added the required column `providerName` to the `rideshare` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tripId` to the `rideshare` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `rideshare` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "rideshare_eventId_key";

-- AlterTable
ALTER TABLE "rideshare" DROP COLUMN "eventId",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "dropoffLocation" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "pickupLocation" TEXT,
ADD COLUMN     "pickupTime" TIMESTAMP(3),
ADD COLUMN     "providerName" TEXT NOT NULL,
ADD COLUMN     "tripId" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AddForeignKey
ALTER TABLE "rideshare" ADD CONSTRAINT "rideshare_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
