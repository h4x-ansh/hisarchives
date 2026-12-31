# HisArchives Studio

The Windows and Android app for adding and editing archives and journal entries. It logs in to Supabase as the owner.

- `web/` is the app itself (plain HTML, CSS and JavaScript), the same for both.
- `main.cjs` is only the Windows window around it. `android/` is the Android one, made with Capacitor.
- The database rules are in `../supabase/migrations/009_studio_owner.sql`.
- No keys are stored in this folder. The app asks for the project URL and the publishable key once. Never give it the secret (service_role) key.

Windows installer: `npm install`, then `npm run build`. It ends up in `dist/`.

Android APK (needs JDK 21 and the Android SDK): `npm install`, `npm run android`, then `gradlew assembleRelease` in `android/`. It ends up in `android/app/build/outputs/apk/release/`. Raise `versionCode` in `android/app/build.gradle` for every new version.

The signing key is in `.hisarchives-studio` in the user folder of the computer. Keep a copy of that folder somewhere safe and private: without it, a new version cannot update the installed app. Never put it in this project.
