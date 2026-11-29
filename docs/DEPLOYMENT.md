# פריסה

השרת מארח יישומים אחרים. אין לעצור אותם, אין לפתוח להם פורט, ואין להשתמש במסד, בסוד או בשם השירות שלהם.

## בידוד

- תיקייה: `/opt/chanan-aflalo`
- משתמש מערכת: `chanan`
- שירות: `chanan-aflalo.service`
- מסד: `chanan_aflalo` ב־PostgreSQL המקומי, עם משתמש נפרד
- האזנה: `127.0.0.1:28471`
- מדיה: `/opt/chanan-aflalo/data/media`

הפורט נבחר אחרי בדיקת `ss`. פורטים תפוסים כללו בין השאר 22, 80, 443, 3000, 3001, 3002, 5432, 6379, 8000–8010, 8090 ו־8099. חומת האש אינה נפתחת.

## גישה

אין עדיין דומיין מאושר. הגישה היא מנהרת SSH:

```bash
ssh -L 28471:127.0.0.1:28471 root@45.63.98.209
```

ואחר כך `http://127.0.0.1:28471`. זהו HTTP רק על המחשב המקומי דרך המנהרה. אין להפנות אליו דומיין ציבורי בלי TLS.

כשיהיה דומיין, מפעילים את `deploy/nginx.conf.example` רק אחרי `nginx -t`, מנפיקים תעודה, ומגדירים `SITE_URL` ל־HTTPS ו־`COOKIE_SECURE=true`.

## עדכון

```bash
cd /opt/chanan-aflalo
npm ci
npx prisma migrate deploy
npm run db:seed
NODE_OPTIONS=--max-old-space-size=1536 npm run build
systemctl restart chanan-aflalo
curl -fsS http://127.0.0.1:28471/api/health
```

הזריעה אינה דורסת תוכן שכבר נערך. קובץ `.env` נשאר בשרת בהרשאה 600 ואינו נכנס ל־Git.

הודעת דוא״ל על פנייה חדשה היא רשות. בלי הפרמטרים הפנייה נשמרת בניהול. כדי לשלוח את ההודעה שנכתבה בטופס, יחד עם השם וכתובת הדוא״ל, מוסיפים ב־`.env` של השרת בלבד: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` ו־`SMTP_FROM`. לחשבון Gmail נדרשת סיסמת יישום, והיא אינה נרשמת ב־Git. ערך שמכיל רווח נשמר במרכאות.

## נסיגה

לפני עדכון שומרים עותק של התיקייה וגיבוי מסד. אם הבנייה נכשלת אין מפעילים מחדש את השירות. אם השירות עלה ואינו עונה, חוזרים לקומיט הקודם, בונים שוב, ומפעילים רק את `chanan-aflalo`.

## גיבוי

```bash
cd /opt/chanan-aflalo
set -a && . ./.env && set +a
sh ./deploy/backup.sh
```

`deploy/backup.sh` שומר `pg_dump` וארכיון מדיה, בודק ששניהם נקראים, ומוחק קבצים מקומיים ישנים מ־14 יום. שחזור מסד נעשה עם `pg_restore` אל מסד `chanan_aflalo` בלבד.

טיימר `chanan-aflalo-backup.timer` מפעיל את `deploy/backup-daily.sh` בלי לעצור את האתר. שעון השרת הוא UTC והטיימר אינו מקבל אזור זמן, לכן הוא מתעורר ב־00:00 וב־01:00 UTC: אלה 03:00 בישראל בקיץ ובחורף. הסקריפט רץ רק אחרי 03:00 לפי Asia/Jerusalem, ורק פעם אחת באותו יום. אחר כך הוא מעתיק את התיקייה למאגר Restic נפרד ומוצפן, אם `/etc/chanan-aflalo/restic.env` קיים. הסיסמה ומפתחות הגישה נשארים בשרת ואינם נכנסים ל־Git.

## שלב 2

מיגרציה `20261129183000_lesson_series` הוחלה על `chanan_aflalo` ב־29 בנובמבר 2026 אחרי הגיבוי `db-20261129T114130Z.dump`. המסד הזמני `chanan_aflalo_test` הוסר. השירות הופעל מחדש על `127.0.0.1:28471`.

לפני עדכון הבא:

1. לגבות עם `./deploy/backup.sh`.
2. להחיל רק את `npx prisma migrate deploy` על `chanan_aflalo`.
3. לבנות מחדש ולהפעיל רק את `chanan-aflalo`.
4. לבדוק את `GET /api/health` ואת `/admin/lessons` דרך המנהרה.

נסיגה של המיגרציה, כל עוד לא נשמרו שיעורים שצריך לשמור:

```sql
DROP TABLE "Lesson";
DROP TABLE "LessonSeries";
ALTER TABLE "SiteSettings"
  DROP COLUMN "homeLessonsIntro",
  DROP COLUMN "homeLessonsTitle",
  DROP COLUMN "lessonsFeaturedTitle",
  DROP COLUMN "lessonsIntro",
  DROP COLUMN "lessonsRecentTitle",
  DROP COLUMN "lessonsSeoDescription",
  DROP COLUMN "lessonsSeoTitle",
  DROP COLUMN "lessonsSubtitle",
  DROP COLUMN "lessonsTitle",
  DROP COLUMN "lessonsVisible",
  DROP COLUMN "showLessonsHome";
```

אחר כך מוחקים את שורת המיגרציה מ־`_prisma_migrations` רק אם חוזרים לקוד בלי המודלים. אין לאפס את המסד ואין למחוק מאמרים או פניות.
