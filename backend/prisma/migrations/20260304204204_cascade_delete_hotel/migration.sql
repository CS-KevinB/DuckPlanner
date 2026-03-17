-- DropForeignKey
ALTER TABLE "hotel" DROP CONSTRAINT "hotel_tripId_fkey";

-- AddForeignKey
ALTER TABLE "hotel" ADD CONSTRAINT "hotel_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
