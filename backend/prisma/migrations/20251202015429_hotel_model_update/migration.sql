/*
  Warnings:

  - You are about to drop the column `eventId` on the `hotel` table. All the data in the column will be lost.
  - You are about to drop the column `roomNum` on the `hotel` table. All the data in the column will be lost.
  - You are about to drop the column `roomType` on the `hotel` table. All the data in the column will be lost.
  - Added the required column `address` to the `hotel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `checkIn` to the `hotel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `checkOut` to the `hotel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tripId` to the `hotel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `hotel` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "hotel_eventId_key";

-- AlterTable
ALTER TABLE "hotel" DROP COLUMN "eventId",
DROP COLUMN "roomNum",
DROP COLUMN "roomType",
ADD COLUMN     "address" TEXT NOT NULL,
ADD COLUMN     "checkIn" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "checkOut" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "roomNumber" TEXT,
ADD COLUMN     "tripId" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AddForeignKey
ALTER TABLE "hotel" ADD CONSTRAINT "hotel_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trip"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
