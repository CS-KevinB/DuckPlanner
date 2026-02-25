-- AlterEnum
ALTER TYPE "EventType" ADD VALUE 'RentalCar';

-- CreateTable
CREATE TABLE "rentalCar" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pickupTime" TIMESTAMP(3),
    "dropoffTime" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rentalCar_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "rentalCar" ADD CONSTRAINT "rentalCar_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
