---
name: HisArchives
description: A painted film-poster landscape whose time of day changes with its lead.
colors:
  ground: "#250a17"
  petrol: "#0d2f38"
  petrol-deep: "#08212a"
  rose: "#eaa3a4"
  peach: "#f8cfb2"
  wine: "#611429"
  cream: "#fff2dd"
  press: "#ffe08a"
typography:
  lettering:
    fontFamily: "Shrikhand, Brush Script MT, cursive"
    fontSize: "min(25vw, 23svh, 230px)"
    fontWeight: 400
    lineHeight: 0.92
  heading:
    fontFamily: "Rozha One, Georgia, serif"
    fontSize: "clamp(1.85rem, 3vw, 2.6rem)"
    fontWeight: 400
    lineHeight: 1.15
  body:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.6
rounded:
  button: "999px"
  poster: "6px"
components:
  button-primary:
    backgroundColor: "{colors.press}"
    textColor: "{colors.ground}"
    rounded: "{rounded.button}"
    padding: "10px 24px 11px"
  button-primary-hover:
    backgroundColor: "#ffffff"
---

## Overview

This system covers the home page (`/`), the archives page (`/archives`), the journal (`/journal`), the story (`/me`) and the live room (`/live`). Records have no page of their own: the open book shows everything, with a button when the entry has a link, and `/archives/...` addresses go to `/archives`. Source: `components/identity-page.tsx`, `components/archive-page.tsx`, `components/journal-page.tsx`, `components/story-page.tsx` and their `.module.css` files. The menu is shared in `components/top-strip.tsx`.

The page is one landscape from dusk to night. One figure stands in front of a large sun, behind a painted name. Every 6.5 seconds the figure slowly fades (2.8 seconds) to the next, and the time of day changes with it: dusk for Ansh, a red moon for Sasuke, pale dawn for the mirror photo.

The archives page is the same painted world by the sea: Thorfinn stands on the shore before a red sun while a longship leaves, after the owner's line "Kahin pahunchne ke liye, kahin se nikalna bahut zaroori hota hai."

The journal is the same world indoors: a notebook on a wooden desk under a lamp, with chai and a pencil. Its pages are cream paper with blue rules, a red margin and ink text in Kalam, a handwriting font used only there.

The story is a weekly manga: black ink on tinted newsprint. It tells the owner's life in order: Mr. Robot in 2019, first code, Delhi, the gym, the return in 2025, the Discord crew, a failed try at animation, RAW Studio, a page of dates, and the college he is aiming for. Each chapter has its own paper: peach cover, rose for Veni, pale green for Vidi, yellow for Vici. Only "Beauty Saves" is in colour. Vici is 2027, so it stays half drawn in blue pencil.

The live room is a real 3D bedroom desk at night (three.js, everything modelled in code). The monitor shows what the owner is doing right now, and the objects on the desk are for playing with, never links. The window follows the real time in India.

## Colors

The page background runs in one gradient from `ground` to `petrol-deep`. Bright colour comes from the skies and the posters. Letters are cream; rose marks categories and dates.

`press` marks buttons, and links on dark ground. It is never decoration.

## Typography

Shrikhand is only for the name and the logo. Rozha One is for headings and titles. Baloo 2 (500 and 700) carries everything else. Headings stay small so the pictures lead. Dela Gothic One is only for the story page; `app/fonts/dela-gothic-subset.woff2` holds English letters and the Japanese characters used there, so a new character needs a new file.

## Layout

Content sits in a 1140px column with generous vertical space. The menu collapses at 900px and content becomes one column at 700px.

## Elevation & Depth

Depth comes from layers: sky, sun, clouds, hills, power lines, figure, ground, lettering. They shift slightly with the mouse. Fine film grain covers the page. There are no soft shadows, glass or glows.

### Scroll motion

On the home page, `components/home-motion.ts` (GSAP ScrollTrigger, with Lenis for smooth scrolling) moves CSS variables from 0 to 1, and the stylesheet decides what they do:

1. The camera moves into the opening scene while the sun sets and stars appear.
2. Words light up from dim to full as you reach them.
3. The screen holds for the projects, and each poster opens out of its own sun.
4. The moon rises behind the live room's cat, sitting on a mailbox, at the end.

Someone who opens the site on the home page first gets "Click to enter" (`components/enter-gate.tsx`), as on the live page. That click starts the song. It does not come back when they return from another page.

On the archives page, `components/archive-motion.ts` does the same: the sun sets, stars appear and the ship leaves; the screen holds while the drawers open one after another (wide screens only, and hovering still wins).

On the journal, `components/journal-motion.ts` turns the pages: the scroll position is the page position, and a turning page is cut into strips so it bends. Buttons, arrow keys and swipes scroll to the next stop. Phones show one page at a time.

On the story, `components/story-motion.ts` holds each chapter on screen and marks parts as they land (`data-at`), so panels slam in with a shake. The cover is cut in two, chapter two opens through Batman's eye, the domain opens as a circle, and colour spreads from Arnheid. Other whole pages either wipe in along a slant (`.enter`) or drop like a slab (`.drop`). On the crew page, six friends' Discord pictures and names sit above the heads, with the owner's in the middle above them, also on phones (in rows on tall screens), fetched by `lib/discord-people.ts` with the `DISCORD_BOT_TOKEN` setting; without it they are left out.

With reduced motion or on very short screens, none of this runs and the page shows its still layout.

## Shapes

The disc is the repeating shape: hero sun, childhood portrait, every poster, closing moon. Buttons are pills and posters use 6px corners.

## Components

- **Scene:** one visible figure at a time, with Pause and Next. It stays still when the visitor prefers reduced motion.
- **Poster:** a character in front of a disc, with the title at the bottom. Full screen, one at a time, with a named progress bar. In the still layout it becomes a grid. Software projects show a real picture of what they make.
- **Skill rows:** ruled rows written as words, without logos.
- **Thorfinn:** floats in front of the sun. Hovering (or tapping) lights the sky, sun and rings behind him. The owner asked to keep this. It is the only glow in the system.
- **Memory in the sky:** Arnheid, faint and recoloured to the sky, fills the space behind the ship on wide screens. The owner chose her.
- **Drawers:** records stand on a shelf as painted book spines, and one slides open sideways on hover or focus. On phones they stack and open downwards on tap. Each known record has its own colour and picture; new ones take the next colour and show their cover image. Only the button inside is a link.
- **Notebook:** cover with stickers, the owner's name and photo on the first right page, then one spread per entry: date, taped photo and mood on the left, writing on the right. Text writes itself the first time a page is opened. Entries without a photo get a small painting for their mood.
- **Manga panel:** slanted corners given separately for wide screens and phones, with an ink border and cream narrator boxes. Photos of the owner are only colour tinted (ink to paper), never dotted or textured. Drawings are tinted to the chapter's paper.
- **Cursor:** a cream crosshair on every page (`public/cursor/`), red on clickable things, with corners that lock onto the link or button (`components/aim-lock.tsx`). Text fields keep the normal cursor.
- **Live room:** Along the top sit two slim glass cards: the Discord account (picture, name, server tag, status) and the music player. Links run along the bottom. The room is kept nearly empty: one big window with a huge moon or sun and the city, a slim black monitor, the cat (sunglasses, red bandana, nods to the music, talks back when poked) on the window ledge, a record player with a song frame that follow Spotify only (cover, name, Spotify logo, sound bars), a lamp that starts switched off, one framed picture and a small plain two-line note on the window. The sky follows the time in India. On phones the view goes to the music while a Spotify song is on, and to the monitor otherwise. `components/live/room.ts` draws it, `presence.ts` reads Discord through Lanyard, `screen.ts` paints the monitor and the song frame, `tapes.ts` plays the music. Objects in the room do something (monitor, lamp, window, and the cat that turns its head) and are never links: the links are the text row under it. What is on is also written as text, and without 3D only that text is shown. Setup steps are in LIVE.md. If a device can't start the 3D, or loses it, the page tries once more with a lighter room and then shows a picture of the room (`public/live/room-*.webp`) with the real screen drawn on the monitor. Retake those pictures if the room changes.
- **Closing scene:** the silhouette watching the moon.

## Do's and Don'ts

- Do keep the anime and Batman characters, the owner's photos and his own wording.
- Do keep one figure in the centre. Don't place the three side by side.
- Don't make headings or blocks oversized. The owner asked for smaller.
- Don't use violet, glass panels, gradient text or small labels above headings.
