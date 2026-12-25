# CORDON — Tactical Public Order

A top-down, real-time-with-pause HTML5 tactical public order game inspired by **Door Kickers**, placing you in **Silver Control** to direct **Police Support Units** while managing crowd psychology and public opinion.

## Features
- **Main Menu & Tactical Briefing**: Atmospheric launch menu featuring **Single Deployment** (standalone maps & Sandbox), **Operations** (multi-deployment story campaigns starting with **Ballykinler Validation**), an animated **Tactical Briefing** program (with terminal boot sequence, 20 looping top-down drill animations across 6 modules, and concise keyboard/mouse action cards), and **Options** (persistent volume control & keyboard shortcut reference).
- **Door Kickers-Style Squad Controls**: Draw smooth custom movement paths (`Left-Drag`) with automatic A* obstacle routing around buildings/props, Prison Architect-style stuck-officer recovery, right-click waypoint & unit order menus (with real-time keyboard shortcuts), position & rotate formation facing (`Right-Drag` or `Shift + Left-Drag`), and pause/execute anytime (`Space`).
- **Gold Command Intel & Mission Briefings**: Each operation displays an intelligence level supplied by **Gold**, your available **Police Support Units**, and a **Protesters** assessment that reveals exact figures at high intel, widening ranges at lower intel, and `?` when intelligence is minimal.
- **4 Specialised Police Support Unit Types**:
  - **Shield Squad**: Switchable formations (`Line`, `Wedge`, `Echelon-L`, `Echelon-R`, `Box`) with directional riot shields, **Closed Cordon** (`F` — massive push force & impact resistance), **Baton Charge** (`G` — stows shields to the side for lower defence while batons rout orange rioters and escalate blue/yellow protesters by one level), and **Demonstrate Force** (`H` — holds ground while drumming batons on shields to drive back blue/yellow protesters and force orange rioters to step back and halt melee attacks).
  - **Snatch Squad**: Fast extraction team that darts in to detain **Instigators** and stunned rioters (`F`), then automatically resumes its planned route.
  - **Gunner Team**: Arc-of-fire **Baton Rounds** (`F` — routs radicalised rioters and stuns instigators, but radicalises peaceful/agitated protesters and costs Public Opinion), wind-drifting **CS Tear Gas** (`G`), and **Flashbangs** (`H`).
  - **Water Cannon**: Extended-range concentrated **Pulse** (`F`) to drive back surges & extinguish distant petrol bomb fires, **Sweep** (`G`) to oscillate from side to side across a wide arc and deter crowds from crossing (smoothly slewing between targets when redirected), and **Stop Spray** (`H`) to deactivate the cannon whenever active.
- **Crowd Psychology & Public Opinion**: Mixed Peaceful Protesters, Rioters, and megaphone-rallying Instigators. Funnel crowds cleanly towards green side exits; avoid kettling or using gas/water/flashbangs on peaceful demonstrators or Public Opinion will drop.
- **Operations — Ballykinler Validation (8-Serial POPS Campaign)**:
  - `BV-01` **Junction Diversion** — 1 Shield vs 10 peaceful protesters at a T-junction (`Echelon Right` + `Closed Cordon`)
  - `BV-02` **Square Perimeter** — 1 Shield surrounded by 10 radicalised protesters (`Box / Square` + `Baton Charge`)
  - `BV-03` **Divide & Pacify** — 2 Shields vs 10 peaceful & 10 radicalised protesters (`Demonstrate Force` + `Baton Charge`)
  - `BV-04` **Targeted Extraction** — 1 Shield + 1 Snatch introducing Instigators & Snatch extraction
  - `BV-05` **Less-Lethal Support** — 1 Shield + 1 Snatch + 1 Gunner introducing Gunner tactical tools (Dusk Ops)
  - `BV-06` **Escalating Disorder** — 2 Shields + 1 Snatch + 2 Gunners vs elevated 65% rioting disorder with petrol bombs (Night Ops)
  - `BV-07` **Flashpoint Suppression** — 2 Shields + 1 Snatch + 1 Water Cannon introducing Water Cannon fire suppression against five active road fires (Dusk Ops)
  - `BV-08` **Final Validation** — Combined-arms POPS assessment with 2 Shields, 1 Snatch, 1 Gunner, and 1 Water Cannon against nocturnal disorder and road fires (Night Ops)
- **13 Single Deployments (Ordered by Difficulty) + Sandbox Mode**:
  - `OP-01` **Market Street Precinct** *(Routine · Day Ops · High Intel)* — Pedestrian market stall lanes
  - `OP-02` **City Hall Cordon** *(Routine · Day Ops · High Intel)* — Royal Avenue & City Hall steps
  - `OP-03` **University Quadrangle** *(Moderate · Day Ops · High Intel)* — Campus lawns & high Public Opinion sensitivity
  - `OP-04` **Lagan Crossing** *(Moderate · Day Ops · High Intel)* — River crossing with main road bridge & southern footbridge
  - `OP-05` **Monument Square** *(Moderate · Dusk Ops · Moderate Intel)* — Law Courts square & central fountain
  - `OP-06` **Central Station Concourse** *(Elevated · Dusk Ops · Moderate Intel)* — Railway terminus & bus interchange
  - `OP-07` **Matchday Turnstiles** *(Elevated · Dusk Ops · Moderate Intel)* — Stadium stand & crush-barrier chicanes
  - `OP-08` **Harbour Container Quays** *(Elevated · Dusk Ops · Moderate Intel)* — Dockside container alleys sealed by harbour water
  - `OP-09` **Interface Flashpoint** *(High · Night Ops · Low Intel)* — Divided interface wall with dual gateways & road fires
  - `OP-10` **Station Siege** *(High · Night Ops · Minimal Intel)* — District Station multi-approach petrol-bomb siege
  - `OP-11` **Five-Points Roundabout** *(High · Night Ops · Low Intel)* — Large radial roundabout with dual-arc flanking & fires
  - `OP-12` **Depot Blockade** *(Critical · Night Ops · Low Intel)* — Logistics estate arson surge with twin Water Cannons
  - `OP-13` **Cathedral Quarter Surge** *(Critical · Night Ops · Minimal Intel)* — Blind-intel multi-axis nocturnal disorder
  - **Sandbox Mode** with customisable map (all 13 urban maps), time of day, crowd size, rioter ratio, instigators, and squad roster.
- **Dynamic Procedural Audio**: Web Audio API soundscape with escalation-reactive crowd murmur, distant sirens, water cannon roar, crackling fires, and layered tactical SFX.

## Running Locally
Because the project uses native ES modules (`<script type="module">`), serve the directory with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Standalone Single-File Build
To bundle the entire game (HTML, CSS, and all JS modules) into a single offline-playable HTML file with zero external dependencies:

```bash
node scripts/build-standalone.mjs
```

This generates `dist/cordon-standalone.html`, which is also published as a downloadable asset on the repository's **GitHub Releases** page.

## Controls
- **Select Squad**: Left-click squad or `1`–`5` (double-click card or double-tap `1`–`5` to centre camera)
- **Draw / Continue Smooth Path**: Left-click or drag on the map to extend the selected squad's existing plan (strictly routes around buildings & obstacles, never through them; drag directly off a squad to start fresh)
- **Waypoint & Unit Orders (Door Kickers Style)**: Right-click directly on any **unit** (even without a path) or anywhere along a **drawn path** to set **Formation** (with symbols), **Tactical Tool** (including aiming ranged tools like Tear Gas / Sweep from that point), **Go-Code hold (`A`/`B`/`C`)**, **Timed Pause (`2s`–`10s`)**, **Facing Direction**, or **Reset Path Here** to trim & re-plan the ending — using clicks or the same real-time hotkeys (`Q`–`T`, `F`–`H`, `Z`/`X`/`V`, `Esc`)
- **Quick Facing**: Right-click & drag on a unit, path, or open ground (or `Shift + Left-Drag`)
- **Execute Go-Codes**: `Z` Alpha · `X` Bravo · `V` Charlie (or click the Go-Code bar)
- **Shield Formations**: `Q` Line · `W` Wedge · `E` Echelon-L · `R` Echelon-R · `T` Box
- **Tactical Tools**: `F` / `G` / `H` (Left-click target when targeted; Right-click or `Esc` to cancel)
- **Pause / Execute**: `Space` · **Game Speed (`0.5×` – `2.0×`)**: Top-right speed slider (or `Tab` to cycle presets) · **Restart**: `Backspace`
- **Camera**: Arrow keys / Middle-drag to pan · Mouse wheel to zoom towards cursor · `C` to reset view
