# Emberfall (web version)

The browser version of Emberfall, the short metroidvania. It runs in Safari on an iPhone from a link, with nothing to install. It is plain HTML5 canvas and JavaScript with no third-party code. `../build-web.sh` bundles it into `app.js`, so old browsers can run it too.

It started as a straight port of the SpriteKit game (9 rooms, double jump, Dash, Parry, 3 bosses) and now goes further than the iOS app:

- **5 more rooms and 3 more bosses** past the Forgefather, each built around area attacks:
  - **The Ashen Seer** teleports, calls up eruptions under you and fires bolt novas.
  - **Slagmaw** ground-pounds out fire rings, raises geyser pillars and calls down meteors.
  - **The Ember Tyrant** (final boss) sweeps marching flame pillars, spins bullet spirals, sets off inferno blasts and dive-slams.
  - The first three bosses also gained area attacks in their second phase.
- **Ember Bolt (✦):** a ranged attack from the start. It aims at the nearest foe in front of you. Beating the Forgefather makes it fire three bolts. Seer and Slagmaw each give +1 heart.
- **Home page, pause menu (❚❚ or Esc) and a damage slider** (×0.5 to ×10) under Settings or in the pause menu.

## Play

- **iPhone:** open the GitHub Pages link in Safari and turn the phone sideways. For full screen, tap **Share → Add to Home Screen** and launch it from the icon. It works offline after the first load.
- **Computer:** arrows or A/D move, Space jump, X strike, F Ember Bolt, C dash, V parry, Esc pause.
- **PS4 controller (paired with a computer or phone):** left stick or D-pad move, ✕ jump, □ strike, △ Ember Bolt, ○/R1/R2 dash, L1/L2 parry, OPTIONS pause. Menus work with the D-pad, ✕ and ○.
- **PS4 browser:** untested on a console. If it doesn't pass the controller to the page, the hero follows the pointer, ✕ jumps, and attacks are automatic. Add `?ps4` to the address to try that mode elsewhere.

Touch controls match the iOS app: the left half of the screen is a floating joystick, and the right side has ⤒ jump, ⚔ strike, ✦ Ember Bolt, ➤ dash and ◈ parry. ❚❚ at the top right pauses.

Progress saves in the browser (localStorage), separately from the iOS app.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page shell, menu styles, full-screen and home-screen settings, "turn your phone" screen |
| `game.js` | Everything else: physics, player, enemies, bosses, area attacks, HUD, menus, touch and keyboard input |
| `pad.js` | Game controller input and menu navigation (Lairforge has a copy in `src/05-pad.js`) |
| `app.js` | Built file that the page loads. Run `../build-web.sh` after editing the others. |
| `rooms.js` | Room maps as ASCII tiles (same format as `Rooms.swift`) |
| `sw.js` | Offline cache. Bump `VERSION` when the game files change. |
| `manifest.webmanifest`, `icons/` | Home-screen app name and icon |

## Run locally

```
npx http-server docs -p 8080
```

Then open http://localhost:8080.
