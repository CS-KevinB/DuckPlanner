/*
  Warnings:

  - A unique constraint covering the columns `[tripId,name,startTime]` on the table `Activity` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Activity" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "Activity_tripId_name_startTime_key" ON "Activity"("tripId", "name", "startTime");
