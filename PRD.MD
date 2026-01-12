# PRD.md

## Product Name
Pokemon Emerald 100% Completion Automation Support Tool

---

## Overview

EmeraldMapInterfaceTool is a **companion tool for GBOperatorHelper** that supports Claude Code CLI's development and testing of a Pokemon Emerald 100% completion bot.

This tool provides:
1. **100% Completion Tracking** - Data model of all completion requirements
2. **Procedural Lua Script Generation** - Generate mGBA Lua scripts from route definitions
3. **Test Infrastructure** - Test cases and verification for Claude Code testing
4. **Route Planning** - Optimal paths for 100% completion

### Relationship to GBOperatorHelper

| Repository | Purpose |
|------------|---------|
| **GBOperatorHelper** | Python bot that plays Pokemon Emerald via mGBA-http |
| **EmeraldMapInterfaceTool** | Support tool for completion tracking, Lua generation, testing |

---

## Problem Statement

GBOperatorHelper is an autonomous bot for Pokemon Emerald, but lacks:
- **Completion tracking**: No structured data of 100% requirements
- **Route definitions**: No machine-readable route files
- **Lua generation**: Manual Lua script writing is slow
- **Test infrastructure**: No formal test cases for verification

Manual tracking doesn't scale. Claude Code needs structured data to assist with bot development efficiently.

---

## Goals and Objectives

### Primary Goal
Provide structured data and tooling that accelerates GBOperatorHelper development via Claude Code CLI.

### Secondary Goals
- Track automation progress toward 100% completion
- Generate syntactically correct Lua scripts automatically
- Define verifiable test cases for each route segment
- Maintain sync with GBOperatorHelper memory addresses

---

## In-Scope Features

### 1. 100% Completion Data Model

| Category | Count | Examples |
|----------|-------|----------|
| Pokemon (Living Dex) | 386 | Catch, evolve, breed, trade |
| Items | ~500+ | TMs, HMs, Key Items, Berries |
| Trainers | ~600+ | Required + optional battles |
| Badges | 8 | Gym badges |
| Battle Frontier | 7 | Gold symbols |
| Contests | 20 | 5 categories x 4 ranks |

### 2. Route Definitions

Machine-readable route files that define:
- Step-by-step navigation
- Required button inputs
- Expected game states at checkpoints
- Completion items achieved

### 3. Lua Script Generation

Generate Lua scripts for mGBA from route definitions:
- Input sequence scripts
- Memory watchpoint scripts
- State verification scripts

### 4. Test Case Definitions

Structured test cases for Claude Code verification:
- Preconditions (save state, position)
- Action sequences
- Expected outcomes (memory values, position)

---

## Out of Scope

- **Bot execution** - GBOperatorHelper handles gameplay
- **Browser automation** - No web scraping
- **Cloud sync** - Local operation only
- **Non-Emerald games** - Emerald only

---

## Success Metrics

1. **Data Coverage**: 100% of completion requirements documented
2. **Lua Validity**: 100% of generated Lua loads in mGBA without errors
3. **Test Usability**: Test cases successfully used by Claude Code
4. **Sync Accuracy**: Memory addresses match GBOperatorHelper

---

## Definition of Done

1. All 100% completion requirements documented in JSON
2. Intro route defined and Lua generated
3. At least one test case usable by Claude Code
4. CLI commands functional end-to-end
5. Memory addresses synced with GBOperatorHelper

---

*Last updated: 2025-12-31*
