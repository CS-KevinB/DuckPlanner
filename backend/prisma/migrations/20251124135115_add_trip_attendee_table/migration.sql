-- CreateEnum
CREATE TYPE "AttendeeType" AS ENUM ('OWNER', 'VIEWER');

-- CreateTable
CREATE TABLE "trip_attendee" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "type" "AttendeeType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_attendee_pkey" PRIMARY KEY ("id")
);
