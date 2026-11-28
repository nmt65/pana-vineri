# Până vineri

**Banii tăi. Alegerile tale.** Un simulator interactiv de educație financiară în limba română, creat pentru adolescenți și proiectul Banometrie.

12 zile simulate, 270 lei fictivi, trei momente de decizie. Cei 70 lei pentru drum și mâncare rămân alocați separat; alegerile schimbă doar cei 200 lei flexibili. Reperul de 50 lei este didactic, nu o recomandare financiară universală.

![Pagina de pornire, redesign final](docs/previews/final-reference-1440.png)

## Ce include upgrade-ul

- **O identitate vizuală nouă:** suprafață albă caldă, bleumarin și auriu, cronologie de 12 zile, bugetul protejat separat, tipografie locală Manrope și semnătura Colegiului Național „Ștefan cel Mare”; adaptare pentru desktop, tabletă și telefon.
- **Alegeri cu previzualizare:** selectezi o opțiune și vezi costul, suma rămasă și media orientativă pe zi. Banii se debitează numai la confirmare.
- **Traseu vizibil:** cronologia celor 12 zile, bonul actualizat, feedback după fiecare decizie și reluarea exactă a progresului.
- **Bilanț și alternative:** combini liber opțiunile celor trei decizii, compari toate cele opt trasee, urmărești graficul și poți deschide valorile pe zile într-un tabel. Traseul original rămâne păstrat.
- **Laborator de buget:** patru slidere, trei exemple și alocare vizuală. Calculul este `(buget − necesități − rezervă) / zile`; laboratorul nu modifică jocul.
- **Poveste animată de 12 secunde:** compoziție Remotion cu Player real, încărcat local numai la deschidere. Controale în română, pauză, reluare, navigare cu tastatura și cadru static pentru mișcare redusă.
- **Reflecție și export:** regula personală se salvează local; exportul anonim conține calculele și alegerile, fără textul liber.
- **Compatibilitate:** salvările vechi v2 sunt migrate; când browserul blochează salvarea, jocul continuă și afișează un mesaj clar.

## Rulare locală

Aplicația este statică. Nu are nevoie de instalare, build, backend, chei API sau cont.

```sh
python -m http.server 8000
```

Deschide [localhost:8000](http://localhost:8000).

Nu există analytics sau transmiterea stării jocului către un server. Fonturile, ilustrațiile și animația sunt servite din același proiect. Pentru un dispozitiv folosit la clasă, butonul de încheiere șterge sesiunea înaintea următorului elev.

## Structură

| Fișier / director                     | Rol                                                               |
| ------------------------------------- | ----------------------------------------------------------------- |
| `index.html`                          | Pagina de pornire, laboratorul, shell-ul jocului și dialogurile   |
| `assets/simulation.js`                | Modelul financiar pur, validarea stării și exportul               |
| `assets/game.js`                      | Decizii, confirmare, progres, bilanț, comparații și reflecție     |
| `assets/lab.js`                       | Laboratorul, previzualizările și încărcarea opțională a animației |
| `assets/base.css`, `assets/theme.css` | Componente comune, joc și identitate vizuală responsive           |
| `assets/fonts/`                       | Fonturi locale și licența SIL OFL pentru DM Sans                  |
| `assets/motion-preview.js`            | Bundle-ul Remotion gata pentru publicare                          |
| `motion/`                             | Sursa TypeScript/React, lockfile și build-ul animației            |
| `tests/`                              | Testele modelului și verificările Playwright                      |
| `docs/`                               | Design, materialul Canva, capturi și verificări                   |

## Teste

Testele modelului nu necesită dependențe:

```sh
node --test tests/simulation.test.cjs
```

Pentru testele complete în browser, instalează dependențele izolate din `tests/`:

```sh
cd tests
npm ci
npx playwright install chromium
npm test
```

Testele pornesc propriul server local. Dacă există deja un Chromium instalat:

```sh
CHROMIUM_EXECUTABLE_PATH=/cale/catre/chromium npm test --prefix tests
```

Sunt verificate toate cele opt combinații financiare, confirmarea fără debitare dublă, persistența, alternativele, navigarea, exportul fără reflecție, evitarea injectării HTML, limitele laboratorului, migrarea v2, stocarea blocată și layout-ul mobil.

Vezi [verificările upgrade-ului](docs/verification.md) pentru controalele vizuale, de accesibilitate și Remotion efectuate suplimentar.

## Editarea animației

Aplicația publicată folosește bundle-ul versionat. Numai editarea animației necesită instalare și recompilare:

```sh
cd motion
npm ci
npm run dev
npm run typecheck
npm run build
```

Detalii despre compoziție, API-ul Player-ului și licențe: [motion/README.md](motion/README.md).

## Design și material vizual

Materialul de lansare are o pagină de 1080 × 1350 px. Sursa HTML editabilă și previzualizările sunt incluse în `docs/design/`.

[Documentația vizuală](docs/design-upgrade.md) descrie paleta, principiile de interfață și fișierele incluse în proiect.

## Publicare pe Vercel

Păstrează framework-ul **Other**, directorul rădăcină al repository-ului și comenzile de instalare/build necompletate. Fișierele statice și bundle-ul animației sunt deja pregătite.

O ramură de lucru permite revizuirea upgrade-ului și un Preview Deployment. Publicarea pe ramura de producție se face prin integrarea normală Git/Vercel a proiectului.
