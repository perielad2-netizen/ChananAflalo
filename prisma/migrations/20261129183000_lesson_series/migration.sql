-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "homeLessonsIntro" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "homeLessonsTitle" TEXT NOT NULL DEFAULT 'שיעורים נבחרים',
ADD COLUMN     "lessonsFeaturedTitle" TEXT NOT NULL DEFAULT 'סדרות נבחרות',
ADD COLUMN     "lessonsIntro" TEXT NOT NULL DEFAULT 'מגוון שיעורים בנושאי הלכה, רפואה, טהרת המשפחה ודיני ממונות, לעיון וללימוד בזמן המתאים לכם.

בחרו בנושא המעניין אתכם וצפו בשיעורים מתוך סדרות הלימוד של הרב חנן אפללו.',
ADD COLUMN     "lessonsRecentTitle" TEXT NOT NULL DEFAULT 'שיעורים שפורסמו לאחרונה',
ADD COLUMN     "lessonsSeoDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "lessonsSeoTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "lessonsSubtitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "lessonsTitle" TEXT NOT NULL DEFAULT 'שיעורי תורה והלכה',
ADD COLUMN     "lessonsVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showLessonsHome" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "LessonSeries" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL DEFAULT '',
    "categoryId" TEXT,
    "coverMediaId" TEXT,
    "speaker" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "seoTitle" TEXT NOT NULL DEFAULT '',
    "seoDescription" TEXT NOT NULL DEFAULT '',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonSeries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "seriesId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL,
    "youtubeId" TEXT NOT NULL,
    "thumbnailMediaId" TEXT,
    "durationSeconds" INTEGER,
    "recordedOn" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LessonSeries_slug_key" ON "LessonSeries"("slug");

-- CreateIndex
CREATE INDEX "LessonSeries_status_featured_sortOrder_idx" ON "LessonSeries"("status", "featured", "sortOrder");

-- CreateIndex
CREATE INDEX "LessonSeries_categoryId_idx" ON "LessonSeries"("categoryId");

-- CreateIndex
CREATE INDEX "Lesson_seriesId_sortOrder_idx" ON "Lesson"("seriesId", "sortOrder");

-- CreateIndex
CREATE INDEX "Lesson_status_publishedAt_idx" ON "Lesson"("status", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_seriesId_slug_key" ON "Lesson"("seriesId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_seriesId_youtubeId_key" ON "Lesson"("seriesId", "youtubeId");

-- AddForeignKey
ALTER TABLE "LessonSeries" ADD CONSTRAINT "LessonSeries_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "LessonSeries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

