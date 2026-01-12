# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Overview

**EmeraldMapInterfaceTool** is a companion tool for [GBOperatorHelper](../GBOperatorHelper) that assists Claude Code CLI's testing capabilities for procedurally building automation scripts for a Pokemon Emerald 100% completion bot.

### Relationship to GBOperatorHelper

```
┌─────────────────────────────────────────────────────────────────┐
│                    GBOperatorHelper                              │
│  (Python bot - state machines, emulator control, gameplay)       │
│                                                                  │
│  src/games/pokemon_gen3/intro_handler.py  → Intro automation    │
│  src/games/pokemon_gen3/battle_handler.py → Battle AI           │
│  scripts/mGBASocketServer.lua             → Emulator bridge     │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          │ consumes
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                  EmeraldMapInterfaceTool (this repo)             │
│  (Completion tracking, Lua generation, test infrastructure)      │
│                                                                  │
│  data/completion/       → 100% completion checklist              │
│  src/lua-generator/     → Procedural Lua script generation       │
│  src/testing/           → Test case definitions & verification   │
│  src/routes/            → Route planning & optimization          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Core Responsibilities

### 1. 100% Completion Tracking

Track all requirements for Pokemon Emerald 100% completion:
- Living Dex (386 Pokemon)
- All items (TMs, key items, berries, etc.)
- All trainers defeated
- Battle Frontier symbols (Gold)
- Contest ribbons (all categories, all ranks)
- Secret Base decorations
- Pokedex completion flags

**Data source**: https://pokemoncompletion.com/completion/emerald

### 2. Procedural Lua Script Generation

Generate Lua scripts for mGBA from route definitions:
- Input sequence scripts (button presses)
- Memory watchpoint scripts
- State verification scripts
- Helper function libraries

### 3. Claude Code Testing Infrastructure

Support AI-assisted development of GBOperatorHelper:
- Define test cases with expected states
- Checkpoint assertions
- Regression test suites
- Integration with Claude Code workflow

### 4. Route Planning

Define and optimize routes for 100% completion:
- Main story progression
- Optional content ordering
- Resource management paths
- RNG manipulation sequences

---

## Build Commands

```bash
# Install dependencies
npm install

# Run CLI
node src/cli/index.js <command>

# CLI Commands
node src/cli/index.js status                    # Show completion tracking status
node src/cli/index.js progress                  # Show automation progress vs 100%
node src/cli/index.js generate-lua <route>      # Generate Lua script for route
node src/cli/index.js test-case <checkpoint>    # Generate test case definition
node src/cli/index.js export <file>             # Export completion data
node src/cli/index.js import <file>             # Import completion data

# Lua Generation
node src/cli/index.js generate-lua intro        # Generate intro sequence Lua
node src/cli/index.js generate-lua route101     # Generate Route 101 Lua
node src/cli/index.js generate-lua gym1         # Generate Gym 1 Lua

# Testing
node src/cli/index.js test-define intro-truck   # Define test for truck exit
node src/cli/index.js test-verify intro-truck   # Verify test passes
```

---

## Architecture

```
EmeraldMapInterfaceTool/
├── src/
│   ├── cli/                    # Command-line interface
│   │   └── index.js
│   │
│   ├── completion/             # 100% completion tracking
│   │   ├── checklist.js        # Full checklist data model
│   │   ├── categories.js       # Pokemon, items, trainers, etc.
│   │   ├── progress.js         # Track automation status
│   │   └── validator.js        # Validate completion state
│   │
│   ├── lua-generator/          # Procedural Lua generation
│   │   ├── templates/          # Lua code templates
│   │   │   ├── input-sequence.lua.tmpl
│   │   │   ├── memory-watch.lua.tmpl
│   │   │   └── state-verify.lua.tmpl
│   │   ├── generator.js        # Main generation logic
│   │   ├── routes.js           # Route-to-Lua conversion
│   │   └── helpers.js          # Common Lua helper functions
│   │
│   ├── testing/                # Test infrastructure
│   │   ├── test-cases/         # Test case definitions (JSON)
│   │   ├── checkpoints.js      # Checkpoint definitions
│   │   ├── assertions.js       # State assertion helpers
│   │   └── runner.js           # Test execution
│   │
│   └── routes/                 # Route planning
│       ├── main-story.js       # Main story route
│       ├── post-game.js        # Post-game content
│       ├── battle-frontier.js  # Battle Frontier route
│       └── optimizer.js        # Route optimization
│
├── data/
│   ├── completion/             # 100% completion data
│   │   ├── pokemon.json        # All 386 Pokemon locations
│   │   ├── items.json          # All items and locations
│   │   ├── trainers.json       # All trainer battles
│   │   ├── flags.json          # Event flags for tracking
│   │   └── requirements.json   # Dependencies between items
│   │
│   ├── memory/                 # Memory map data
│   │   ├── emerald-us.json     # US version addresses
│   │   └── offsets.json        # Common offsets
│   │
│   └── routes/                 # Route definition files
│       ├── intro.json
│       ├── gym1-roxanne.json
│       └── ...
│
├── output/                     # Generated files
│   ├── lua/                    # Generated Lua scripts
│   └── tests/                  # Generated test files
│
├── docs/
│   ├── 100-percent-guide.md    # 100% completion requirements
│   ├── lua-api.md              # mGBA Lua API reference
│   └── integration.md          # GBOperatorHelper integration
│
├── CLAUDE.md                   # This file
├── STATUS.md                   # Current project status
├── BLOCKERS.md                 # Active blockers
└── NEXT_STEPS.md               # Prioritized actions
```

---

## Data Models

### Completion Item

```typescript
interface CompletionItem {
  id: string;                    // Unique identifier
  category: CompletionCategory;  // Pokemon, Item, Trainer, etc.
  name: string;                  // Human-readable name
  location: string;              // Where to obtain
  prerequisites: string[];       // Required items/flags before this
  automationStatus: AutomationStatus;
  routePhase?: number;           // Which phase of the 100% route
  memoryAddress?: number;        // Address to verify completion
  flagId?: number;               // Event flag ID
}

type CompletionCategory =
  | 'pokemon'           // Living Dex entry
  | 'item'              // Items (TMs, key items, etc.)
  | 'trainer'           // Trainer battles
  | 'badge'             // Gym badges
  | 'frontier-symbol'   // Battle Frontier symbols
  | 'contest-ribbon'    // Contest ribbons
  | 'secret-base'       // Secret Base decorations
  | 'pokedex-flag'      // Pokedex seen/caught flags
  ;

type AutomationStatus =
  | 'not-started'       // No automation exists
  | 'in-progress'       // Being worked on in GBOperatorHelper
  | 'implemented'       // Code exists but not verified
  | 'verified'          // Tested and working
  | 'blocked'           // Blocked by dependency
  ;
```

### Route Definition

```typescript
interface RouteDefinition {
  id: string;
  name: string;
  phase: number;                 // 1-8 matching GBOperatorHelper phases
  prerequisites: string[];       // Required routes before this
  checkpoints: Checkpoint[];     // Verification points
  steps: RouteStep[];
  completionItems: string[];     // Items completed by this route
}

interface RouteStep {
  type: 'navigate' | 'battle' | 'interact' | 'menu' | 'wait';
  description: string;
  inputs?: ButtonInput[];        // For Lua generation
  expectedState?: StateAssertion;
}

interface Checkpoint {
  id: string;
  description: string;
  memoryChecks: MemoryAssertion[];
  position?: { x: number; y: number; map: [number, number] };
}
```

### Lua Script Template

```typescript
interface LuaTemplate {
  name: string;
  description: string;
  template: string;              // Lua code with {{placeholders}}
  parameters: TemplateParam[];
}

interface GeneratedLua {
  filename: string;
  content: string;
  route: string;
  generatedAt: number;
  checksum: string;
}
```

---

## Integration with GBOperatorHelper

### Shared Memory Map

This tool uses the same memory addresses as GBOperatorHelper:

```javascript
// Must match src/games/pokemon_gen3/memory_map.py
const EMERALD_MEMORY = {
  SAVE_BLOCK_1_PTR: 0x03005D8C,
  SAVE_BLOCK_2_PTR: 0x03005D90,
  PLAYER_X_OFFSET: 0x0,
  PLAYER_Y_OFFSET: 0x2,
  MAP_GROUP_OFFSET: 0x4,
  MAP_NUM_OFFSET: 0x5,
  EVENT_FLAGS_OFFSET: 0x1270,
  // ... etc
};
```

### Phase Alignment

Routes should align with GBOperatorHelper phases:

| Phase | GBOperatorHelper | EmeraldMapInterfaceTool Route |
|-------|------------------|-------------------------------|
| 1 | Infrastructure | N/A (setup) |
| 2 | Bot Connection | N/A (setup) |
| 3 | State Detection | N/A (setup) |
| 4 | Intro Sequence | `intro.json` |
| 5 | First Gym | `gym1-roxanne.json` |
| 6 | Main Story | `main-story-*.json` |
| 7 | Post-Game | `post-game.json` |
| 8 | 100% Completion | `completion-*.json` |

### Test Case Format

Test cases should be usable by Claude Code when testing GBOperatorHelper:

```json
{
  "id": "intro-truck-exit",
  "description": "Verify player exits truck to Littleroot",
  "preconditions": {
    "saveState": "after-new-game",
    "position": { "x": 3, "y": 3, "map": [25, 40] }
  },
  "steps": [
    { "action": "wait", "ticks": 30 },
    { "action": "press", "button": "Down", "hold": 16 },
    { "action": "wait", "ticks": 60 }
  ],
  "assertions": [
    { "type": "map", "expected": [0, 9], "description": "In Littleroot" },
    { "type": "position", "x": { "min": 5, "max": 8 }, "y": { "min": 6, "max": 9 } }
  ]
}
```

---

## Key Constraints

1. **No Network Requests** - All operations are local
2. **No Browser Automation** - Work with data models directly
3. **Emerald-Only** - Focus solely on Pokemon Emerald
4. **GBOperatorHelper Compatibility** - Output must work with existing bot
5. **Claude Code Friendly** - Design for AI-assisted development

---

## Development Rules

1. **Sync with GBOperatorHelper** - Keep memory addresses in sync
2. **Validate Generated Lua** - All generated Lua must be syntactically valid
3. **Atomic Route Steps** - Each step should be independently testable
4. **Document Assumptions** - Record all assumptions in `docs/assumptions.md`
5. **No Placeholders** - Implement completely or not at all

---

## Quick Reference

### GBOperatorHelper Location
```
C:\Users\mtoli\Documents\Code\GBOperatorHelper
```

### Key GBOperatorHelper Files
- `src/games/pokemon_gen3/intro_handler.py` - Current intro state machine
- `src/games/pokemon_gen3/memory_map.py` - Memory addresses
- `scripts/mGBASocketServer.lua` - Lua socket server
- `CLAUDE.md` - Bot methodology and instructions

### pokemoncompletion.com Data
- Emerald map: https://pokemoncompletion.com/completion/emerald
- Source repo: https://github.com/RainingChain/pokemoncompletion

### mGBA Lua API
- Documentation: https://mgba.io/docs/scripting.html
- Socket server: Uses port 8888 for communication

---

## Success Criteria

1. **Completion Tracking**: Full 100% checklist with automation status
2. **Lua Generation**: Generate working Lua scripts from route definitions
3. **Test Infrastructure**: Usable test cases for Claude Code verification
4. **GBOperatorHelper Integration**: Output is directly consumable by bot

---

*Last updated: 2025-12-31*
