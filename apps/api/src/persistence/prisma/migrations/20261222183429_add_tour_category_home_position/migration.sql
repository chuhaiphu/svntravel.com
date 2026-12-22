-- AlterTable
ALTER TABLE "TourCategory" ADD COLUMN     "homePosition" INTEGER;

-- UnpinTour
-- The highest home position of a tour drops from 10 to 8, so a tour at position 9 or 10 leaves the home page.
UPDATE "Tour" SET "homePosition" = NULL WHERE "homePosition" > 8;
