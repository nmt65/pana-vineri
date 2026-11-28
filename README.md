# Până vineri

Simulator educațional în limba română pentru adolescenți, realizat pentru proiectul Banometrie.

## Rulare locală

```sh
python -m http.server 8000
```

Deschide http://localhost:8000. Nu sunt necesare dependențe sau variabile de mediu.

## Publicare pe Vercel

Importă repository-ul GitHub în Vercel, alege framework **Other**, rădăcina repository-ului și lasă comenzile de instalare/build necompletate. Fiecare push pe main va publica noua versiune.

## Funcționalități

- Simulare de 12 zile, cu 3 decizii și bugetul inițial de 270 lei (70 lei protejați).
- Calcul automat, feedback, comparație contrafactuală și reflecție.
- Salvarea locală a progresului, ștergerea sesiunii, export anonim.
- Resurse complementare How Economics Works.

Nu există autentificare, backend sau colectare de date personale. Datele sunt locale browserului. Reperul de 50 lei este didactic.

## Teste

Pornește serverul local și rulează `python tests/e2e.py` (necesită Playwright Python și Chromium).
