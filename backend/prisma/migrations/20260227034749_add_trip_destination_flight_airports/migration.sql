-- AlterTable
ALTER TABLE "Flight" ADD COLUMN     "arrivalAirport" TEXT,
ADD COLUMN     "arrivalLat" DOUBLE PRECISION,
ADD COLUMN     "arrivalLng" DOUBLE PRECISION,
ADD COLUMN     "departureAirport" TEXT,
ADD COLUMN     "departureLat" DOUBLE PRECISION,
ADD COLUMN     "departureLng" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "trip" ADD COLUMN     "destination" TEXT,
ADD COLUMN     "lat" DOUBLE PRECISION,
ADD COLUMN     "lng" DOUBLE PRECISION;
