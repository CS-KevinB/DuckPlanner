/*
  Warnings:

  - A unique constraint covering the columns `[tripId,departureTime]` on the table `Flight` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Flight_tripId_departureTime_key" ON "Flight"("tripId", "departureTime");
