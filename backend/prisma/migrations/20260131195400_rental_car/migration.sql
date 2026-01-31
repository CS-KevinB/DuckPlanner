/*
  Warnings:

  - You are about to drop the `rentalCar` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "rentalCar" DROP CONSTRAINT "rentalCar_tripId_fkey";

-- DropTable
DROP TABLE "rentalCar";

-- CreateTable
CREATE TABLE "rental_car" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pickupTime" TIMESTAMP(3),
    "dropoffTime" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rental_car_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "rental_car" ADD CONSTRAINT "rental_car_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
