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

## נסיגה

לפני עדכון שומרים עותק של התיקייה וגיבוי מסד. אם הבנייה נכשלת אין מפעילים מחדש את השירות. אם השירות עלה ואינו עונה, חוזרים לקומיט הקודם, בונים שוב, ומפעילים רק את `chanan-aflalo`.

## גיבוי

```bash
cd /opt/chanan-aflalo
set -a && . ./.env && set +a
./deploy/backup.sh
```

שחזור מסד נעשה עם `pg_restore` אל מסד `chanan_aflalo` בלבד.
