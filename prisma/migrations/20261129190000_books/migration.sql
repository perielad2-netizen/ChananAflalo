-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "booksIntro" TEXT NOT NULL DEFAULT 'גלו את ספרי הרב העוסקים בעולם ההלכה, הרפואה והמשפט העברי.',
ADD COLUMN "booksOrderPhone" TEXT NOT NULL DEFAULT '',
ADD COLUMN "booksSeoDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN "booksSeoTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN "booksTitle" TEXT NOT NULL DEFAULT 'ספרי הרב',
ADD COLUMN "booksVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "homeBooksIntro" TEXT NOT NULL DEFAULT 'גלו את ספרי הרב העוסקים בעולם ההלכה, הרפואה והמשפט העברי.',
ADD COLUMN "homeBooksMediaId" TEXT,
ADD COLUMN "homeBooksTitle" TEXT NOT NULL DEFAULT 'ספרי הרב חנן אפללו',
ADD COLUMN "showBooksHome" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "Book" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "price" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "coverMediaId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Book_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Book_status_sortOrder_idx" ON "Book"("status", "sortOrder");
