# Emberfall

A short, original metroidvania for iPhone and iPad, built with Swift and SpriteKit. No third-party code, and all art is drawn in code.

You are a lantern-bearer in the Sunken Forge. Explore nine linked rooms, earn new abilities from three bosses, and rekindle the forge.

| Ability | How you get it | What it does |
|---|---|---|
| Updraft Plume | Shrine of Updraft | Double jump |
| Dash ➤ | Defeat the Molten Warden | A fast burst with i-frames. Shatters cracked walls. One dash in the air per jump. |
| Parry ◈ | Defeat the Gloomwing Matron | A short guard window. It reflects fireballs back at their source and staggers enemies and bosses. |

## Play in the browser

The `docs/` folder holds a web version of the whole game (same rooms, bosses and abilities, with the same touch controls). It runs in Safari on an iPhone from a GitHub Pages link with nothing to install. See [docs/README.md](docs/README.md).

## Install on your iPhone (Sideloadly)

1. Open this repo on GitHub and go to **Releases**. Download `Emberfall.ipa` from the newest `Emberfall build N`.
   (Each run of **Actions → Build unsigned IPA** also has an `Emberfall-ipa` artifact.)
2. Open Sideloadly, plug in your iPhone, drag `Emberfall.ipa` in, enter your Apple ID and press **Start**.
3. On the phone, trust your developer profile under **Settings → General → VPN & Device Management**, then turn on Developer Mode if iOS asks.

With a free Apple ID, sideloaded apps expire after 7 days. Re-sign them in Sideloadly when that happens. Your save stays on the phone.

## How to play

| Control | Action |
|---|---|
| Left thumb (anywhere on the left half) | Floating joystick: move |
| ⤒ | Jump. Hold it to jump higher, and tap again in mid-air once you have the Updraft Plume. |
| ⚔ | Strike |
| ➤ | Dash (appears once unlocked) |
| ◈ | Parry (appears once unlocked). Press it just before a hit lands. |

- **Ember shrines** heal you and save your progress.
- **Spikes** hurt you and send you back to the last safe ledge.
- **Cracked walls** shatter when you Dash into them.
- **Sealed doors** have a sentinel turret in front. Parry its shot back into it to break the seal.

### Map

```
                                   [H Sealed Forge] ── [I Forgefather's Throne: BOSS 3]
                                          │ (sealed door: needs Parry)
[D Warden's Threshold] ── [E Crucible: BOSS 1] ── [F Scorched Span] ── [G Gloomwing Roost: BOSS 2]
        │ (high shaft: double jump)                (cracked wall: needs Dash)
[A Ashen Gate] ── [B Cinder Halls] ── [C Shrine of Updraft]
```

### Bosses
1. **The Molten Warden.** He walks toward you and leaps at you. Fire waves run along the floor when he lands. Below half health he speeds up and throws fireball volleys. Beating him unlocks **Dash**.
2. **The Gloomwing Matron.** She flies, swoops at you and spits ash bolts. Below half health ash rains down from the ceiling. Parry a swoop to knock her out of the air. Beating her unlocks **Parry**.
3. **The Forgefather.** His shield blocks your sword. Parry his fire lobs back at him, or parry his charge, to break the shield, then strike. He charges into walls, which brings debris down, and below half health he adds slams.

## Building

The CI workflow `.github/workflows/build-ipa.yml` runs on every push to `main`:

1. XcodeGen generates `Emberfall.xcodeproj` from `project.yml`.
2. `xcodebuild` builds for `iphoneos` with code signing turned off.
3. The workflow puts `Emberfall.app` in `Payload/`, zips it as `Emberfall.ipa`, uploads it as an artifact and publishes it as a GitHub Release.

To build locally on a Mac: `brew install xcodegen && xcodegen generate && open Emberfall.xcodeproj`.

## Code layout

| File | What it holds |
|---|---|
| `Emberfall/Rooms.swift` | Room maps as ASCII tiles, plus their exits. Edit these to add areas. |
| `Emberfall/GameScene.swift` | Game loop, tile physics, camera, HUD, touch controls, title and victory screens |
| `Emberfall/Entities.swift` | Player, enemies, projectiles and turrets |
| `Emberfall/Bosses.swift` | The three bosses and their shared base class |
| `Emberfall/StoreService.swift` | StoreKit 2 hook for a "Supporter Pack" in-app purchase |
| `Emberfall/Support.swift` | Save data (UserDefaults), physics body, input state |

## Making money from it (ideas)

- **Premium unlock:** ship this as a free demo, then sell the deeper areas as one in-app purchase. `StoreService` is already wired up. Create `com.mabram12.emberfall.supporter` (or a new ID) in App Store Connect.
- **Supporter Pack / cosmetics:** lantern colours and cloak skins. The visuals are already code-drawn, so these are cheap to add.
- **Speedrun leaderboard:** the game already tracks your best clear time. Adding Game Center would help people find the game.
- Purchases only work in an App Store or TestFlight build, not in a sideloaded IPA.
