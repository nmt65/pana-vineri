# Până vineri

**12 zile. Tu faci planul.** O experiență de educație financiară în limba română, realizată pentru proiectul Banometrie 2026.

Aplicație publică: https://banometrie.howeconomicsworks.com/

## Experiența

- **Plan personal:** prioritate și rezervă dorită între 0 și 100 lei.
- **Simulare:** 270 lei fictivi, dintre care 70 lei alocați necesităților și 200 lei flexibili. Trei decizii: concert (90 lei), abonament (39 lei), încărcător (65 lei sau împrumut).
- **Consecințe explicate:** selecția previzualizează efectul; numai confirmarea înregistrează costul. Fiecare alegere are un beneficiu și un compromis.
- **Bilanț:** jurnal, grafic, tabel cu toate cele opt trasee și comparație care schimbă o singură alegere, păstrând traseul original.
- **Transfer:** cinci întrebări pe un caz fictiv separat, cu feedback și două adaptări financiare acceptabile.
- **Șase misiuni / trei capitole:** nevoi și dorințe, preț în ore, abonamente, cost total, facturi și neprevăzut. 18 exerciții, explicații, reluare fără penalizări și pașaport de practică tipăribil.
- **Laborator:** buget, necesități, rezervă și interval ajustabile; izolat de simulare.
- **Ghid pentru profesori:** atelier propus de 45 minute, extensii opționale, limite și evaluare.

Rezerva este un obiectiv în interiorul celor 200 lei, nu bani suplimentari. Soldul maxim nu este un clasament al alegerilor. Misiunile publice nu expun variantele T0, T1 și T30 ale evaluării.

## Date și funcționare

Fără cont, backend, analytics sau trimiterea răspunsurilor către un server. Starea se salvează în localStorage, în browserul curent. Reflecția liberă nu apare în export. Ghidul include un control pentru ștergerea întregului progres local; reluarea simulării păstrează misiunile.

Fonturile și toate resursele aplicației sunt locale. Funcțiile esențiale folosesc HTML, CSS și JavaScript standard. Stilul vizual continuă identitatea proiectului: hârtie caldă, bleumarin, portocaliu, calendar și bonul deciziilor. Exemplele oferite de utilizator au orientat harta de progres și tonul accesibil: https://banometrie.vercel.app/ și https://banut-nine.vercel.app/.

## Rulare

Aplicația este statică, fără build obligatoriu:

~~~sh
python3 -m http.server 8000
~~~

Deschide http://localhost:8000/.

## Structură activă

| Fișier | Rol |
| --- | --- |
| index.html | Structura comună, navigare și dialog |
| assets/simulation.js | Economia scenariului și validarea progresului |
| assets/experience-model.js | Plan, comparație și corectarea transferului |
| assets/experience.js | Planul, simularea, bilanțul, laboratorul și ghidul |
| assets/experience.css | Identitatea vizuală și adaptarea la ecrane |
| assets/missions-model.js | Cele șase misiuni și validarea răspunsurilor |
| assets/missions-ui.js | Hartă, exerciții și pașaport |
| assets/missions.css | Stilurile misiunilor |
| tests/ | Teste ale modelelor și scenariu de verificare în browser |

Fișierele game.js, lab.js, navigation.js, stilurile anterioare și sursele Remotion rămân în istoricul proiectului/directoarele sale, dar noul index nu le încarcă. Capturile din docs/previews anterioare acestei revizii descriu versiunea anterioară.

## Verificare

~~~sh
npm run test:model --prefix tests
~~~

Suită independentă de browser, cu 20 de teste: toate cele opt trasee, debitare unică, restaurare, export, plan, comparație izolată, transfer și 18 întrebări ale misiunilor.

Scenariul reproductibil pentru Chromium:

~~~sh
npm ci --prefix tests
npx --prefix tests playwright install chromium
npm run test:e2e --prefix tests
~~~

Starea verificărilor efectiv executate este în docs/verification.md. Rularea tehnică nu reprezintă un test de utilizabilitate cu elevi și nu demonstrează impactul educațional.

## Publicare

Repo-ul este conectat la proiectul Vercel existent. Framework: Other; rădăcina repo-ului; fără comandă de build. Ramurile de lucru generează preview-uri, iar ramura main publică versiunea de producție.

