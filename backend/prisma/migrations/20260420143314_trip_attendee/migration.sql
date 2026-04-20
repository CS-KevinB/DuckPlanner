/*
  Warnings:

  - A unique constraint covering the columns `[userId,tripId]` on the table `trip_attendee` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "trip_attendee_userId_tripId_key" ON "trip_attendee"("userId", "tripId");
