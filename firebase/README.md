# Облачная база «Оптом» (Firebase)

- `fb-entry.js` — исходник модуля `fb.js` (обёртка над Firebase SDK 11). Сборка:
  `npm i firebase@11 esbuild && npx esbuild fb-entry.js --bundle --minify --format=iife --target=es2019 --legal-comments=none --outfile=../fb.js`
- `firestore.rules` — правила безопасности: вставить в Firebase Console → Firestore → Правила.
- Настройки проекта (firebaseConfig) вписываются в `index.html` в константу `X_FBC`.
- Вход: номер телефона + пароль (Authentication → Email/Password; адрес вида 998901234567@optom.app).
