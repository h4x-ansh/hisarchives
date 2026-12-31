# Setting up the live room (/live)

To see the room with made-up activity: `/live?demo=1`.

## 1. Discord status, games and Spotify

1. Join the Lanyard Discord server: https://discord.gg/UrXF2cfJ7F. It is free. Your Discord status becomes public.
2. In Discord: Settings, Connections, add Spotify and turn on "Display Spotify as your status".
3. In Discord: Settings, Activity Privacy, turn on sharing your activity.

Leaving that server turns the live status off again. The Discord ID the page follows is in `components/live/presence.ts`.

## 2. YouTube, Chess.com and Instagram on the computer

1. Install the PreMiD extension in your browser: https://premid.app, and follow its setup.
2. In PreMiD, add YouTube, Chess.com and Instagram.

The video title is public while you watch. Turn an activity off in PreMiD when you want privacy.

## 3. Apps on the phone (optional)

Discord can't see phone apps, so the phone has to say which app is open.

1. Send `/apikey` to the Lanyard bot on Discord. Keep that key secret: only put it in your phone's automation app, never in this project.
2. In MacroDroid (Android) or Shortcuts (iPhone), make an automation "when Instagram opens" that sends:
   - Method: PUT
   - Address: `https://api.lanyard.rest/v1/users/760729575789166652/kv/phone`
   - Header: `Authorization` = your key
   - Body: `Instagram`
3. Make another one "when Instagram closes" with method DELETE and the same address and header. The easiest way is to copy the first one and change the trigger, the method and the empty body. Add "screen off" as a second trigger, so locking the phone clears it too.

Any app name works as the body.

## 4. View counter

In Supabase, open SQL Editor, paste `supabase/migrations/007_site_counters.sql` and press Run. Until then the number stays hidden.

## Your own music

Put an mp3 in `public/live/` and add `{ name: "Song", length: 45, src: "/live/song.mp3", art: "/live/song.webp" }` to the list in `components/live/tapes.ts`. `length` is in seconds. `art` is the little square picture in the player (about 144 by 144, also in `public/live/`); without it a music note shows.

The other pages share one quiet song, `public/music/site.mp3`. Replace that file to change it; the volume, and how much quieter it gets each time round, are in `components/site-song.tsx`.
