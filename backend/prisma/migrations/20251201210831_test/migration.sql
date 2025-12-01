/*
  Warnings:

  - A unique constraint covering the columns `[tripId,flightNumber]` on the table `Flight` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Flight_tripId_departureTime_key";

-- CreateIndex
CREATE UNIQUE INDEX "Flight_tripId_flightNumber_key" ON "Flight"("tripId", "flightNumber");
