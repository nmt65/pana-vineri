# Verificarea experienței Până vineri

Revizie: 28 noiembrie 2026.

## Executat

20/20 teste Node ale modelelor trecute. Verifică:

- cele opt combinații ale scenariului și alocarea constantă de 70 lei pentru necesități;
- separarea selecției de confirmare și protecția împotriva debitării duble;
- restaurarea progresului, validarea datelor și excluderea reflecției din export;
- rezerva personală ca obiectiv, fără modificarea soldului;
- comparația unei singure alegeri, cu păstrarea originalului;
- cele cinci întrebări de transfer și ambele adaptări viabile;
- toate cele șase misiuni, cele 18 întrebări, aritmetica, răspunsurile multiple și validarea progresului.

Verificările de sintaxă Node pentru scripturile noi trec.

## Verificare în browser

În previzualizarea Vercel, browserul real a confirmat: ajustarea rezervei cu tastatura; selectarea fără debitare; confirmarea și persistența după reload; skip-link fără pierderea rutei; traseul 200 → 110 → 71 → 6 lei; comparația concertului la 96 lei, apoi a abonamentului la 45 lei, cu originalul 6 păstrat; transfer 5/5; o misiune completă cu răspuns greșit, corectare și progres 1/6 păstrat după reload. Interfețele principale au fost inspectate vizual la lățimea desktop a browserului.

Verificarea responsive continuă în cadrul de dezvoltare docs/qa/responsive.html, care afișează aceeași aplicație într-un iframe cu lățime controlată. Nu simulează sistemul de operare al unui telefon.

Scriptul reproductibil tests/e2e.cjs este actualizat pentru această interfață. Nu a fost executat în mediul de lucru curent: binarul Chromium local nu este disponibil, iar descărcarea sa nu a fost permisă de rețea. Nu se transferă rezultate Playwright sau axe din interfața veche la noua versiune.

## Limite

Rezultatele de mai sus sunt verificări tehnice, nu observații de la elevi. Participarea, cronologia cercetării, utilizabilitatea în clasă și impactul la o lună necesită dovezi reale din pilot. Bugetul și indicatorii publici sunt propuneri, nu rezultate obținute.

