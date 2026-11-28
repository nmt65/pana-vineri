# Până vineri — animația introductivă

Compoziție Remotion de 12 secunde, 960 × 600, 30 fps. Explică bugetul fictiv: 270 lei la început, 70 lei alocați separat pentru necesități, 200 lei flexibili, 12 zile simulate și trei alegeri.

## Dezvoltare

```sh
cd motion
npm ci
npm run dev
```

Studio deschide compoziția `PanaVineriIntro`. Toate animațiile sunt derivate din frame, fără timere sau animații CSS, fără resurse externe, audio ori tracking. Culorile, textele și bugetele se editează în `src/Composition.tsx`.

## Recompilarea pentru aplicație

```sh
npm run typecheck
npm run build
```

Build-ul generează `../assets/motion-preview.js` și notificările de licență alăturate. Aceste fișiere sunt versionate; publicarea aplicației statice nu instalează Node sau dependențe și nu necesită build. `package-lock.json` fixează versiunile. Fișierul este aproximativ 591 KiB (186 KiB gzip), încărcat numai după deschiderea explicației.

## Integrare

Încarcă `assets/motion-preview.js` numai la cererea utilizatorului. Apoi:

```js
const motion = window.PanaVineriMotion.mount(document.getElementById('motion-root'));
if (!motion.reducedMotion) motion.play();
// La închiderea dialogului:
motion.destroy();
```

`mount()` pornește întotdeauna oprit și returnează `play()`, `pause()`, `destroy()` și `reducedMotion`. Preferința de mișcare redusă afișează un cadru final static; utilizatorul poate alege explicit redarea. Player-ul are controale proprii în română: redare/pauză, reluare și un slider nativ cu etichetă accesibilă. Butoanele au minimum 44 × 44 px și sunt plasate sub imagine, astfel încât nu acoperă conținutul pe mobil. Animația nu rulează în buclă. Controalele funcționează cu tastatura, iar straturile grafice decorative sunt ascunse cititoarelor de ecran. Dialogul aplicației păstrează și explicația textuală accesibilă.

Remotion Player, React și React DOM sunt incluse în fișierul local. Nu se folosesc CDN-uri, servicii de randare, chei API sau MP4-uri generate. Player-ul este documentat oficial la https://www.remotion.dev/docs/player/player.

## Licențe

Notificările dependențelor sunt păstrate în `assets/motion-preview.js.LEGAL.txt`. Remotion își publică termenii la https://www.remotion.dev/license.

## Verificare efectuată

Compoziția și integrarea din dialogul aplicației au fost verificate în Chromium la lățimi de 1440 px și 390 px:

- bundle-ul nu este cerut la prima încărcare; se încarcă o singură dată după deschiderea dialogului, inclusiv după redeschideri;
- nu apar cereri de rețea către domenii externe sau erori JavaScript;
- pauza păstrează cadrul, iar reluarea și redarea de la final pornesc corect de la început;
- slider-ul răspunde la Home, End și săgeți; butonul răspunde la Enter;
- închiderea prin buton și Escape demontează Player-ul și restabilește focusul; redeschiderea funcționează;
- mișcarea redusă păstrează cadrul final static până la o redare cerută explicit;
- controalele au minimum 44 px, nu acoperă compoziția și folosesc etichete în română; nu există depășire orizontală la 390 px;
- capturile de la început, de la mijloc, de la final și din dialogul mobil au fost inspectate vizual.
