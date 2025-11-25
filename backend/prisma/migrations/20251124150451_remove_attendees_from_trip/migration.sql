/*
  Warnings:

  - You are about to drop the column `attendees` on the `trip` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `trip` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `trip_attendee` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "trip" DROP COLUMN "attendees",
DROP COLUMN "userId";

-- AlterTable
ALTER TABLE "trip_attendee" DROP COLUMN "type";

-- DropEnum
DROP TYPE "AttendeeType";
