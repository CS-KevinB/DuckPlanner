-- DropForeignKey
ALTER TABLE "Flight" DROP CONSTRAINT "Flight_tripId_fkey";

-- AddForeignKey
ALTER TABLE "Flight" ADD CONSTRAINT "Flight_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
