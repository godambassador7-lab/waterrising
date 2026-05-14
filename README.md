# 💧 WATER RISING — React Native Game

A high-pressure survival arcade game for mobile. Rotate pipes to redirect flood water, respond to emergencies, and keep Station Alpha-7 alive as long as possible.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android) OR Android Studio / Xcode for emulators

### Setup

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start
```

Scan the QR code with Expo Go to run on your device.

---

## 🎮 Gameplay

### Core Mechanic: Pipe Rotation
- Tap any pipe piece to rotate it 90°
- Align pipes to their **target rotation** (they turn green when correct)
- When all pipes on a deck connect from source → drain, the deck is **solved** and drains water
- Pipes randomly break over time — re-align them quickly

### Actions (Bottom Bar)
| Button | Effect | Cooldown |
|--------|--------|----------|
| 🔧 REPAIR | Fix the first broken pipe instantly | Uses a charge |
| ❄️ FREEZE | Stop water rising for 6 seconds | Unlimited uses |
| 💧 PUMP | Drain 15% water immediately | 12s cooldown |
| 🛡️ SEAL | Drain 10% water + fix 1 broken pipe | Uses a charge |

### Events
Random emergency events pop up every 10–15 seconds. You have 8 seconds to respond:
- **Good response** → bonus score, water drops, pump restored
- **Bad response / timeout** → water surges, pipes break, pumps go offline

### Phases
| Time | Phase | Effect |
|------|-------|--------|
| 0–40s | STABLE | Slow rise, infrequent events |
| 40–90s | WARNING | Faster rise, more breaks |
| 90s+ | CRITICAL | Rapid rise, constant chaos |

---

## 🗂 Project Structure

```
WaterRising/
├── App.js                        # Root: screen routing
├── src/
│   ├── game/
│   │   ├── constants.js          # Colors, config, event templates
│   │   └── engine.js             # Pure game logic (no RN deps)
│   ├── hooks/
│   │   └── useGameLoop.js        # Game loop, state management
│   ├── screens/
│   │   ├── TitleScreen.js        # Start screen
│   │   ├── GameScreen.js         # Main gameplay
│   │   └── GameOverScreen.js     # Results
│   └── components/
│       ├── PipeCell.js           # Individual pipe tile (SVG)
│       ├── FloorPanel.js         # 4×4 pipe grid per deck
│       ├── HUD.js                # Top stats bar
│       ├── ActionBar.js          # Bottom action buttons
│       ├── EventModal.js         # Emergency event popup
│       ├── NotifToast.js         # Score/status notifications
│       └── WaterVisual.js        # Animated water layer
```

---

## 🔧 Extending the Game

### Add a new event
In `src/game/constants.js`, add to `EVENT_TEMPLATES`:
```js
{
  id: 'your_event',
  icon: '🔥',
  title: 'FIRE SUPPRESSION',
  desc: 'Thermal event detected. Activate suppressors.',
  good: 'SUPPRESS', bad: 'WAIT',
  waterGood: -5, waterBad: 10,
  scoreGood: 150, scoreBad: 0,
},
```

### Add an upgrade
In `constants.js` → `UPGRADE_DEFS`, then in `engine.js` → `buildInitialState`, apply the upgrade flag.

### Change pipe grid size
Update `GRID_COLS` and `GRID_ROWS` in `constants.js`. The grid auto-adapts.

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| expo | Build toolchain |
| react-native-svg | Pipe rendering |
| expo-linear-gradient | Water visuals, backgrounds |
| expo-haptics | Tactile feedback on tap/events |

---

## 🎨 Art Direction

**Dark sci-fi claustrophobic subsea station**
- Primary: `#00c8ff` (bioluminescent cyan)
- Danger: `#ff3333`
- Success: `#00ff88`
- Background: `#050d1a` (deep ocean dark)
- Font: monospace throughout for terminal aesthetic

---

## 🗺 Roadmap Ideas
- [ ] Upgrade shop between runs (persistent currency)
- [ ] Multiple station themes (Arctic, Volcanic, Alien)
- [ ] Creature attack mini-game (tap to repel)
- [ ] Global leaderboard (depth ranking)
- [ ] Daily challenge runs
- [ ] Toxic / electric / frozen water variants
- [ ] Co-op mode (two players, split decks)
