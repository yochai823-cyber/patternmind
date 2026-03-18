# Build ודיפלוי – PatternMind

## Build מקומי (בוצע)

מהתיקייה הראשית:

```bash
npm run build
```

- Client: `client/dist`
- Server: `server/dist`

הרצה מקומית:

```bash
npm start
```

---

## דיפלוי ב-Render (צעד־אחר־צעד)

1. **העלה את הפרויקט ל-GitHub** (אם עדיין לא):
   - `git init`, `git add .`, `git commit -m "ready for deploy"`
   - צור repo ב-GitHub והדבק: `git remote add origin <url>`, `git push -u origin main`

2. **נכנס ל-[render.com](https://render.com)** ומתחבר ל-GitHub.

3. **New → Web Service** → בוחרים את ה-repo של הפרויקט.

4. **הגדרות (אם Render לא קרא את render.yaml):**
   - Build Command: `npm run build`
   - Start Command: `npm start`
   - Root Directory: ריק (שורש הפרויקט)

5. **Environment (ב-Dashboard של השירות):**
   - `CLIENT_URL` = `https://<שם-השירות>.onrender.com` (הכתובת ש-Render נותן)
   - `SESSION_SECRET` = מחרוזת אקראית ארוכה (אופציונלי אבל מומלץ)
   - `OPENAI_API_KEY` = המפתח שלך (אופציונלי – לשופט/AI)

6. **Deploy** – Render יריץ build ואז start. בסיום תקבל לינק לאתר.

---

## משתני סביבה

| משתנה | חובה | תיאור |
|--------|------|--------|
| `PORT` | לא (ברירת מחדל 3001) | Render מגדיר אוטומטית |
| `CLIENT_URL` | כן ב-production | כתובת האתר (ל-CORS ו-Socket) |
| `SESSION_SECRET` | מומלץ | סוד ל-session |
| `OPENAI_API_KEY` | אופציונלי | לשופט ו-AI |

---

קובץ **render.yaml** בשורש הפרויקט מגדיר ל-Render build ו-start אוטומטית; אם תיצור Web Service מה-repo, Render יכול להשתמש בו.
