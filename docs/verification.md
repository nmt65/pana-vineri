# Verificarea upgrade-ului

## Logica financiară

Cinci teste Node acoperă toate cele opt combinații ale deciziilor. Bugetul inițial rămâne 270 lei, alocarea pentru necesități rămâne 70 lei, iar bugetul flexibil este 200 lei. Cele trei costuri sunt 90, 39 și 65 lei.

- Toate cheltuielile: 194 lei cheltuiți, 6 lei flexibili rămași.
- Nicio cheltuială: 200 lei flexibili rămași.
- Selecția și confirmarea sunt separate; confirmarea nu poate dubla debitarea.
- Alternativele nu rescriu traseul original.
- Exportul nu include reflecția sau un identificator al utilizatorului.

## Browser

Verificări Playwright în Chromium real, prin `tests/e2e.cjs`:

- Tastatură, focus, selecție, confirmare și continuare.
- Reload cu opțiune neconfirmată și pe ecranul de feedback.
- Navigare acasă/laborator și reluarea progresului.
- Traseele cu toate cheltuielile și fără cheltuieli.
- Schimbarea repetată a tuturor alternativelor, restaurarea și resetarea comparației.
- Descărcarea rezumatului și excluderea textului personal.
- Reflecție cu conținut HTML: afișată ca text, fără execuție.
- Ștergerea sesiunii, inclusiv anularea dialogului.
- Browser cu accesul la localStorage refuzat și migrarea salvărilor v2.
- Laborator: 12,50 lei/zi implicit, 15,00 pentru săptămână, 30,00 pentru weekend; limite coerente și zero cheltuieli disponibile; revenirea la preset după limitele minime.
- Laboratorul și previzualizările scenariilor nu modifică starea jocului.

## Inspecție vizuală

Paginile de pornire, laboratorul, alegerea selectată și bilanțul au fost inspectate la 1440, 768, 390 și 360 px. Verificările de layout nu au găsit overflow orizontal sau text tăiat. Au fost corectate pictogramele care depindeau de fonturi de simboluri și suprapunerea cardului de protecție peste suma din bon.

Etichetele graficului au fost mărite pe mobil și graficul are și un tabel deschis la cerere, cu valorile exacte pe zile.

## Accesibilitate

O verificare axe-core pentru regulile WCAG 2 A/AA și WCAG 2.1 AA nu a raportat încălcări automate pe pagina de pornire, decizia selectată și bilanț, după corectarea contrastelor secundare. Acest rezultat automat nu echivalează cu o certificare completă WCAG.

Sunt prezente linkul de salt la conținut, focus vizibil, controale etichetate, dialoguri native, feedback anunțat, grafice cu descriere și valori textuale, respectarea preferinței de mișcare redusă și controale video în română.

## Remotion

TypeScript și build-ul compoziției trec. Testele în aplicația reală la 1440 și 390 px au verificat:

- Nicio cerere pentru bundle înainte de deschiderea animației.
- O singură încărcare la deschidere și redeschidere; nicio cerere către domenii externe.
- Redare, pauză, reluare și navigarea prin slider cu tastatura.
- Butoane de minimum 44 px și controale sub imagine.
- Închidere cu buton și Escape, dezmontare și restaurarea focusului.
- Cadru final static când este activată mișcarea redusă.
- Zero erori JavaScript în fluxurile testate.

Nu s-a randat un MP4. Player-ul interactiv folosește compoziția Remotion inclusă în proiect.

## Materialul vizual

Materialul de lansare este inclus ca sursă HTML și previzualizări de 1080 × 1350 px. Au fost verificate încadrarea, lizibilitatea și poziționarea elementelor.
