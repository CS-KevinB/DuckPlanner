/*
  Warnings:

  - You are about to drop the column `userID` on the `trip` table. All the data in the column will be lost.
  - You are about to drop the `_TripAttendees` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('HOTEL', 'FLIGHT', 'ACTIVITY', 'RIDESHARE');

-- DropForeignKey
ALTER TABLE "_TripAttendees" DROP CONSTRAINT "_TripAttendees_A_fkey";

-- DropForeignKey
ALTER TABLE "_TripAttendees" DROP CONSTRAINT "_TripAttendees_B_fkey";

-- DropForeignKey
ALTER TABLE "trip" DROP CONSTRAINT "trip_userID_fkey";

-- DropForeignKey
ALTER TABLE "user_preferences" DROP CONSTRAINT "user_preferences_userId_fkey";

-- AlterTable
ALTER TABLE "trip" DROP COLUMN "userID",
ADD COLUMN     "attendees" TEXT[],
ADD COLUMN     "locationId" TEXT,
ADD COLUMN     "userId" TEXT;

-- DropTable
DROP TABLE "_TripAttendees";

-- CreateTable
CREATE TABLE "event" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3),
    "type" "EventType" NOT NULL,
    "locationId" TEXT NOT NULL,
    "notes" TEXT,
    "cost" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hotel" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "roomType" TEXT,
    "roomNum" TEXT,

    CONSTRAINT "hotel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flight" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "flightNumber" TEXT NOT NULL,
    "seat" TEXT,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,

    CONSTRAINT "flight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rideshare" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,

    CONSTRAINT "rideshare_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "location" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "location_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "hotel_eventId_key" ON "hotel"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "flight_eventId_key" ON "flight"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "activity_eventId_key" ON "activity"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "rideshare_eventId_key" ON "rideshare"("eventId");
