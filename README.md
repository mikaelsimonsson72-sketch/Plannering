# 💖 Min Planering

En rosa planeringssida för studier: kalender (tentor / skolschema / fritid), att göra-lista, tankebräde för hjärndump, veckomeny + matinköpslista, hemmainköp, billiga recept utan fläsk och skaldjur, pomodoro och studietips. Utseendet byter automatiskt efter årstid, påsk, Halloween och jul.

## Köra lokalt
Öppna `index.html` i webbläsaren, eller kör t.ex. `npx serve` i mappen.

## Lägga ut på GitHub (GitHub Pages)
1. Skapa ett repo på GitHub och ladda upp alla filer (`index.html`, `css/`, `js/`).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Sidan hamnar på `https://<ditt-användarnamn>.github.io/<repo>/`.

## Hur användarkonton och data fungerar
GitHub Pages är statisk hosting, så det finns ingen server som kan skriva filer. Därför:
- Varje **användarnamn** har sin egen data, som sparas i webbläsarens `localStorage` på din enhet. Lösenordet sparas bara som en saltad PBKDF2-hash.
- **Filer:** under ⚙️ Inställningar → *Exportera min data* får du en `.json`-fil med konto och all data. På inloggningssidan kan du importera filen igen, t.ex. på en annan dator eller mobil.
- Det här är inget skydd mot någon som har tillgång till din webbläsare. Lägg inga känsliga uppgifter i appen. Exportera en backup-fil då och då, eftersom rensad webbläsardata tar bort allt.
- Vill du ha riktig synk mellan enheter krävs en backend (t.ex. Supabase/Firebase). Datalagret är samlat i `js/app.js` under "Konton & lagring".
- **Typsnitt:** under Inställningar → *Typsnitt* väljer du bland ca 55 typsnitt (mjuka, serif, handskrift, mono m.fl.). Valet sparas per användare och typsnittet hämtas från Google Fonts först när du väljer det. Lista i `FONT_GROUPS` i `js/data.js`.

## Anpassa
- Nya recept från nätet: knappen 🔄 på receptfliken hämtar live från [TheMealDB](https://www.themealdb.com) (gratis, ingen nyckel, receptspråk engelska). Recept med fläsk eller skaldjur sorteras bort i `FORBIDDEN_EN` i `js/data.js`. Kräver internet; offline visas de inbyggda recepten.
- Recept, tips och teman: `js/data.js`
- Färger per tema: överst i `css/style.css`
