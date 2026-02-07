# Human Stack Run 3D

A hyper-casual 3D endless runner mobile game built with Three.js. Collect NPC characters, build a towering human stack, dodge obstacles, and survive as long as possible!

## Game Features

- **3D Graphics** — Colorful low-poly characters and environments built entirely from Three.js primitives (no external 3D assets needed)
- **5 NPC Types** — Athlete, Heavy Guy, Clown, Grandparent, Ninja — each with unique physics modifiers
- **5 Obstacle Types** — Low bridges, spinning blades, traffic cars, wind zones, falling crates
- **Wobble Physics** — Stack sways realistically based on height and movement
- **Ragdoll Falls** — Characters tumble comically when knocked off
- **Procedural Generation** — Infinite road with buildings, trees, and dynamic scenery
- **Progressive Difficulty** — Speed, obstacle frequency, and patterns scale over time
- **Procedural Audio** — All sounds generated via Web Audio API (zero audio files)
- **Revive System** — One-time revive per run (ad placeholder ready)
- **Local Storage** — Best scores persist between sessions

## Quick Start (Play in Browser)

```bash
cd game
npx serve . -l 3000
```

Then open `http://localhost:3000` on your phone browser (same Wi-Fi network) or desktop.

## Project Structure

```
game/
├── index.html              # Entry point
├── css/style.css           # Mobile-optimized styles
├── js/
│   ├── main.js             # Bootstrap
│   ├── GameManager.js      # Core game loop & state machine
│   ├── Renderer3D.js       # Three.js scene, camera, lighting
│   ├── InputHandler.js     # Touch/mouse drag controls
│   ├── PlayerController.js # Forward & lateral movement
│   ├── StackManager.js     # Character stacking logic
│   ├── CharacterFactory.js # 3D character model builder
│   ├── NPCManager.js       # NPC spawning & collection
│   ├── ObstacleManager.js  # Obstacle spawning & collision
│   ├── LevelGenerator.js   # Procedural road & scenery
│   ├── PhysicsHandler.js   # Wobble & ragdoll physics
│   ├── DifficultyController.js # Progressive difficulty
│   ├── UIManager.js        # HTML overlay UI (menus, HUD)
│   ├── AudioManager.js     # Procedural Web Audio sounds
│   ├── DataStore.js        # localStorage persistence
│   ├── ObjectPool.js       # Generic object pooling
│   └── Constants.js        # All tuning parameters
├── preview.html            # Static 3D scene preview
├── package.json
├── capacitor.config.json
└── README.md
```

## Controls

| Platform | Control |
|----------|---------|
| Mobile   | Touch and drag left/right to steer |
| Desktop  | Click and drag left/right to steer |

## Building Android APK

### Prerequisites

- **Node.js** 18+
- **Java JDK** 17 (for Android build)
- **Android Studio** with SDK 33+ installed
- **Android SDK Command-line Tools** (install via Android Studio SDK Manager)

### Step-by-Step APK Build

```bash
# 1. Navigate to game directory
cd game

# 2. Install dependencies
npm install

# 3. Initialize Capacitor (only first time)
npx cap init "Human Stack Run" com.humanstackrun.game --web-dir .

# 4. Add Android platform (only first time)
npx cap add android

# 5. Sync web files to Android project
npx cap sync

# 6. Option A: Open in Android Studio (recommended for signed APK)
npx cap open android

# 6. Option B: Build debug APK from command line
cd android
./gradlew assembleDebug

# APK output location:
# android/app/build/outputs/apk/debug/app-debug.apk
```

### Signed Release APK (for Play Store)

```bash
cd android

# Generate keystore (first time only)
keytool -genkey -v -keystore release-key.jks -alias humanstackrun \
  -keyalg RSA -keysize 2048 -validity 10000

# Build release APK
./gradlew assembleRelease

# APK location: android/app/build/outputs/apk/release/app-release.apk
```

### Testing on Device

```bash
# Install debug APK directly to connected device
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

## Customization

All game parameters are in `js/Constants.js`:

- **Player speed, physics, controls** — `PLAYER` object
- **Stack wobble, max height** — `STACK` object
- **NPC types, colors, weights** — `NPC_TYPES` array
- **Obstacle sizes, speeds** — `OBSTACLE` object
- **Difficulty progression** — `DIFFICULTY` object
- **Scoring formula** — `SCORING` object

## Performance Notes

- Targets **60 FPS** on mid-range mobile devices
- All 3D models built from shared geometry primitives (minimal draw calls)
- Object pooling prevents garbage collection spikes
- Shadow maps limited to 1024x1024
- Pixel ratio capped at 2x to prevent GPU overload
- Fog culls distant geometry automatically
- Old road segments and scenery are removed as the player advances

## Tech Stack

- **Three.js 0.160** — 3D rendering (loaded via CDN, zero build step)
- **Web Audio API** — Procedural sound synthesis
- **ES6 Modules** — Clean modular architecture
- **Capacitor 5** — Native Android wrapper for APK export
- **No build tools required** — Runs directly from static files

## License

MIT
