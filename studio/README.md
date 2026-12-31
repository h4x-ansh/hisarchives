# HisArchives Studio

The Windows app for adding and editing archives and journal entries. It logs in to Supabase as the owner.

- `web/` is the app itself (plain HTML, CSS and JavaScript). The Android app can use the same folder later.
- `main.cjs` is only the Windows window around it.
- The database rules are in `../supabase/migrations/009_studio_owner.sql`.
- No keys are stored in this folder. The app asks for the project URL and the publishable key once. Never give it the secret (service_role) key.

Build the installer: `npm install`, then `npm run build`. It ends up in `dist/`.
