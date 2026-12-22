# Sunline Sprint

<img src="icons/icon-192.png" width="96" alt="Sunline Sprint icon">

A sunny seaside endless runner for phones and desktop. Installable as an app and playable offline.

## Controls

| | Touch | Keyboard |
|---|---|---|
| Change lane | Swipe left / right | Arrows or A / D |
| Jump | Swipe up | Up, W or Space |
| Roll | Swipe down | Down or S |
| Pause | Pause button | P or Esc |
| Mute | Sound button | M |

## Deploy to Vercel

Import this repository at [vercel.com/new](https://vercel.com/new) and press Deploy. It is a static site, so there is no build step, and `vercel.json` already holds the settings.

## Run locally

Serve the folder over HTTP, for example `npx serve .`, and open the address it prints. Opening `index.html` as a file works too, but without installing or offline play.

## Files

- `index.html`: the whole game. Tuning values are at the top of the script.
- `manifest.webmanifest`, `sw.js`: install details and offline cache.
- `icons/`: exported app icons. The source is `design/icon.html`; run `design/export-icons.ps1` on Windows to export again.

Built with [three.js](https://threejs.org) r128. Fonts: Racing Sans One and Rubik.
