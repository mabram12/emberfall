# Emberfall (web version)

The browser version of Emberfall, the short metroidvania. It runs in Safari on an iPhone from a link, with nothing to install. It is plain HTML5 canvas and JavaScript with no build step and no third-party code.

It is a straight port of the SpriteKit game: the same 9 rooms, physics, enemies, abilities (double jump, Dash, Parry) and 3 bosses.

## Play

- **iPhone:** open the GitHub Pages link in Safari and turn the phone sideways. For full screen, tap **Share → Add to Home Screen** and launch it from the icon. It works offline after the first load.
- **Computer:** arrows or A/D move, Space jump, X strike, C dash, V parry, Enter selects menu items.

Touch controls match the iOS app: the left half of the screen is a floating joystick, and the right side has ⤒ jump, ⚔ strike, ➤ dash and ◈ parry.

Progress saves in the browser (localStorage), separately from the iOS app.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page shell, full-screen and home-screen settings, "turn your phone" screen |
| `game.js` | Everything else: physics, player, enemies, bosses, HUD, touch and keyboard input |
| `rooms.js` | Room maps as ASCII tiles (same format as `Rooms.swift`) |
| `sw.js` | Offline cache. Bump `VERSION` when the game files change. |
| `manifest.webmanifest`, `icons/` | Home-screen app name and icon |

## Run locally

```
npx http-server docs -p 8080
```

Then open http://localhost:8080.
