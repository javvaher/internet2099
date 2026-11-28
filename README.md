# INTERNET 2099 · Museum of Early Digital Humanity

A speculative museum website where a visitor from 2099 explores today's phones, chats, emoji and profiles as ancient relics.
Course project for **1501341 Web Programming**, University of Sharjah, Fall 2026–2027.

## Run it

Open `index.html` in a browser, or (better) serve the folder:

```
python -m http.server 8000
```

then visit http://localhost:8000.

## Put it on GitHub Pages

1. Create a repository and upload **everything in this folder** (keep the folder structure).
2. Repository → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. After a minute the site is live at `https://<username>.github.io/<repo>/`.

## Structure

```
index.html              Foyer: reconstruct the artifact, scroll camera, glass case, drawer wall
artifact.html           Terminal 0417: 3D phone with 7 working apps
communication.html      Lost Messages: chats, voice note, history lens
language-lab.html       Language Lab: BRB, POV, FOMO, LOL, emoji
identity.html           Identity: lift four layers of a profile
emotion.html            Emotion: tone dial
theatre.html            Short-Form Theatre: vertical clip + video with captions track
attention-machine.html  Attention Machine: ranking rules, <dialog>
ai-gallery.html         AI Gallery: stamp statements accurate / invented
footprints.html         Digital Footprints: real JPEG generation loss in canvas
human-archive.html      Human Archive: five notebooks (replace with team stories)
future-postcard.html    Future Postcard: FORM VALIDATION + canvas keepsake
lives.html              Finale: constellation of everyday stories
archive-map.html        SVG floor plan + visitor path (localStorage)
curators-office.html    About, team, sources table, credits
css/style.css           One stylesheet, numbered sections (tokens, shell, components, one block per room)
js/core.js              Shared: menu, door transitions, sound, progress, glass cases, scroll reveal
js/pages/*.js           One script per room
assets/                 Original audio (mp3), video (mp4 + .vtt captions), images
```

## Course requirements map

| Requirement | Where |
|---|---|
| At least 5 linked pages | 15 pages, shared archive nav + next/previous links |
| Multimedia | `<audio>` room tone & voice note, `<video>` with `<track>` captions, images, canvas |
| CSS | custom properties, grid, flexbox, 3D transforms, transitions, keyframes, pseudo-elements, media queries, `prefers-reduced-motion`, `:has()`, `:focus-visible` |
| JavaScript interaction | every room; drag (pointer events), keyboard controls, canvas, Web Audio, localStorage |
| User input verification | `future-postcard.html` + `js/pages/future-postcard.js` (required fields, length, pattern, year range, blocks phones/emails/links, accessible error messages) |
| Front-end only | no backend, no libraries |

## Before submitting

- Curators' Office: replace the five "Member name" placeholders.
- Human Archive: replace the placeholder stories with approved team stories.
- Every member should read the JS for their own rooms; each file starts with a one-line summary and is commented.
