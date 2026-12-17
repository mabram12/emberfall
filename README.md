# Emberfall

A short, original metroidvania for iPhone and iPad, built with Swift and SpriteKit. No third-party code, and all art is drawn in code.

You are a lantern-bearer in the Sunken Forge. Explore five linked rooms, find the **Updraft Plume** (a double jump) to reach a sealed path, and defeat **the Molten Warden** in his crucible.

## Install on your iPhone (Sideloadly)

1. Open this repo on GitHub and go to **Releases**. Download `Emberfall.ipa` from the newest `Emberfall build N`.
   (Each run of **Actions → Build unsigned IPA** also has an `Emberfall-ipa` artifact.)
2. Open Sideloadly, plug in your iPhone, drag `Emberfall.ipa` in, enter your Apple ID and press **Start**.
3. On the phone, trust your developer profile under **Settings → General → VPN & Device Management**, then turn on Developer Mode if iOS asks.

With a free Apple ID, sideloaded apps expire after 7 days. Re-sign them in Sideloadly when that happens. Your save stays on the phone.

## How to play

| Control | Action |
|---|---|
| ◀ ▶ (left thumb, you can slide between them) | Move |
| ⤒ | Jump. Hold it to jump higher. After you find the Updraft Plume, tap again in mid-air. |
| ⚔ | Strike |

- **Ember shrines** heal you and save your progress. If you die, you come back at the last shrine you touched.
- **Spikes** hurt and send you back to the last safe ledge.
- Enemies sometimes drop a glowing orb that heals one heart.

### Map

```
            [D Warden's Threshold] ── [E Crucible: BOSS]
                    │ (high shaft: needs double jump)
[A Ashen Gate] ── [B Cinder Halls] ── [C Shrine of Updraft]
```

### The boss: the Molten Warden
- He walks toward you and leaps at you. When he lands, fire waves run along the floor in both directions, so jump over them.
- Below half health his core ignites. He moves faster and throws fire volleys.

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
| `Emberfall/Entities.swift` | Player, enemies, projectiles and the boss AI |
| `Emberfall/StoreService.swift` | StoreKit 2 hook for a "Supporter Pack" in-app purchase |
| `Emberfall/Support.swift` | Save data (UserDefaults), physics body, input state |

## Making money from it (ideas)

- **Premium unlock:** ship this as a free demo, then sell the deeper areas as one in-app purchase. `StoreService` is already wired up. Create `com.mabram12.emberfall.supporter` (or a new ID) in App Store Connect.
- **Supporter Pack / cosmetics:** lantern colours and cloak skins. The visuals are already code-drawn, so these are cheap to add.
- **Speedrun leaderboard:** the game already tracks your best clear time. Adding Game Center would help people find the game.
- Purchases only work in an App Store or TestFlight build, not in a sideloaded IPA.
