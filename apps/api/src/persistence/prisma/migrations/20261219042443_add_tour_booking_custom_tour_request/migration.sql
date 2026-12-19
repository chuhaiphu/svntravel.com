-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "tourId" TEXT,
    "tourTitle" TEXT NOT NULL,
    "departureDate" TEXT NOT NULL,
    "adultCount" INTEGER NOT NULL,
    "childCount" INTEGER NOT NULL,
    "adultUnitPrice" INTEGER NOT NULL,
    "childUnitPrice" INTEGER,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "customerNote" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "staffNote" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomTourRequest" (
    "id" TEXT NOT NULL,
    "departureDate" TEXT NOT NULL,
    "returnDate" TEXT NOT NULL,
    "adultCount" INTEGER NOT NULL,
    "childCount" INTEGER NOT NULL,
    "provinces" TEXT[],
    "tourCategoryTitles" TEXT[],
    "hotelStarRating" INTEGER,
    "roomType" TEXT,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "customerNote" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "staffNote" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CustomTourRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourCategory" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" JSONB,
    "parentId" TEXT,
    "position" INTEGER NOT NULL,
    "mainImageKey" TEXT,
    "additionalMedia" JSONB NOT NULL DEFAULT '{}',
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "TourCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourCategoryTour" (
    "id" TEXT NOT NULL,
    "tourCategoryId" TEXT NOT NULL,
    "tourId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TourCategoryTour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tour" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" JSONB,
    "provinces" TEXT[],
    "slug" TEXT NOT NULL,
    "visibility" TEXT NOT NULL DEFAULT 'PRIVATE',
    "mainImageKey" TEXT,
    "additionalMedia" JSONB NOT NULL DEFAULT '{}',
    "durationDays" DOUBLE PRECISION,
    "adultPrice" INTEGER,
    "discountPrice" INTEGER,
    "childPrice" INTEGER,
    "homePosition" INTEGER,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "authorUserId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Tour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourView" (
    "id" TEXT NOT NULL,
    "tourId" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "viewedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "viewDate" TEXT NOT NULL,

    CONSTRAINT "TourView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourLike" (
    "id" TEXT NOT NULL,
    "tourId" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "likedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TourLike_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Booking_tourId_idx" ON "Booking"("tourId");

-- CreateIndex
CREATE INDEX "Booking_departureDate_idx" ON "Booking"("departureDate");

-- CreateIndex
CREATE INDEX "Booking_customerName_idx" ON "Booking"("customerName");

-- CreateIndex
CREATE INDEX "Booking_createdAt_idx" ON "Booking"("createdAt");

-- CreateIndex
CREATE INDEX "CustomTourRequest_departureDate_idx" ON "CustomTourRequest"("departureDate");

-- CreateIndex
CREATE INDEX "CustomTourRequest_customerName_idx" ON "CustomTourRequest"("customerName");

-- CreateIndex
CREATE INDEX "CustomTourRequest_createdAt_idx" ON "CustomTourRequest"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "TourCategory_slug_key" ON "TourCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TourCategory_parentId_position_key" ON "TourCategory"("parentId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "TourCategory_position_key" ON "TourCategory"("position") WHERE ("parentId" IS NULL);

-- CreateIndex
CREATE INDEX "TourCategoryTour_tourId_idx" ON "TourCategoryTour"("tourId");

-- CreateIndex
CREATE UNIQUE INDEX "TourCategoryTour_tourCategoryId_tourId_key" ON "TourCategoryTour"("tourCategoryId", "tourId");

-- CreateIndex
CREATE UNIQUE INDEX "Tour_slug_key" ON "Tour"("slug");

-- CreateIndex
CREATE INDEX "Tour_title_idx" ON "Tour"("title");

-- CreateIndex
CREATE INDEX "Tour_createdAt_idx" ON "Tour"("createdAt");

-- CreateIndex
CREATE INDEX "Tour_updatedAt_idx" ON "Tour"("updatedAt");

-- CreateIndex
CREATE INDEX "Tour_views_idx" ON "Tour"("views");

-- CreateIndex
CREATE INDEX "Tour_likes_idx" ON "Tour"("likes");

-- CreateIndex
CREATE INDEX "Tour_homePosition_idx" ON "Tour"("homePosition");

-- CreateIndex
CREATE UNIQUE INDEX "TourView_tourId_ipAddress_viewDate_key" ON "TourView"("tourId", "ipAddress", "viewDate");

-- CreateIndex
CREATE UNIQUE INDEX "TourLike_tourId_visitorId_key" ON "TourLike"("tourId", "visitorId");

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "Tour"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TourCategory" ADD CONSTRAINT "TourCategory_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "TourCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TourCategoryTour" ADD CONSTRAINT "TourCategoryTour_tourCategoryId_fkey" FOREIGN KEY ("tourCategoryId") REFERENCES "TourCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TourCategoryTour" ADD CONSTRAINT "TourCategoryTour_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "Tour"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tour" ADD CONSTRAINT "Tour_authorUserId_fkey" FOREIGN KEY ("authorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TourView" ADD CONSTRAINT "TourView_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "Tour"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TourLike" ADD CONSTRAINT "TourLike_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "Tour"("id") ON DELETE CASCADE ON UPDATE CASCADE;
