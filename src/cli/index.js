#!/usr/bin/env node

/**
 * EmeraldMapInterfaceTool CLI
 *
 * Companion tool for GBOperatorHelper that provides:
 * - 100% completion tracking
 * - Procedural Lua script generation
 * - Test case management
 * - Route planning
 */

import { Command } from 'commander';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = join(__dirname, '..', '..');

// Color output helpers (basic ANSI codes for portability)
const colors = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
};

/**
 * Load JSON file safely
 */
function loadJson(path) {
  try {
    const fullPath = join(ROOT_DIR, path);
    if (!existsSync(fullPath)) {
      return null;
    }
    return JSON.parse(readFileSync(fullPath, 'utf-8'));
  } catch (err) {
    console.error(colors.red(`Error loading ${path}: ${err.message}`));
    return null;
  }
}

/**
 * Get all route definitions
 */
function getRoutes() {
  const routesDir = join(ROOT_DIR, 'data', 'routes');
  if (!existsSync(routesDir)) return [];

  return readdirSync(routesDir)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const route = loadJson(`data/routes/${f}`);
      return route ? { file: f, ...route } : null;
    })
    .filter(Boolean);
}

/**
 * Get all test cases
 */
function getTestCases() {
  const testsDir = join(ROOT_DIR, 'src', 'testing', 'test-cases');
  if (!existsSync(testsDir)) return [];

  return readdirSync(testsDir)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const test = loadJson(`src/testing/test-cases/${f}`);
      return test ? { file: f, ...test } : null;
    })
    .filter(Boolean);
}

/**
 * Get all completion data files
 */
function getCompletionData() {
  const completionDir = join(ROOT_DIR, 'data', 'completion');
  if (!existsSync(completionDir)) return [];

  return readdirSync(completionDir)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const data = loadJson(`data/completion/${f}`);
      return data ? { file: f, ...data } : null;
    })
    .filter(Boolean);
}

/**
 * Status command - show project overview
 */
function statusCommand() {
  console.log(colors.bold('\n=== EmeraldMapInterfaceTool Status ===\n'));

  // Check memory map
  const memory = loadJson('data/memory/emerald-us.json');
  if (memory) {
    console.log(colors.green('OK') + ' Memory map loaded');
    console.log(`  Game: ${memory.game} (${memory.version})`);
    console.log(`  Last sync: ${memory.lastSync}`);
  } else {
    console.log(colors.red('X') + ' Memory map not found');
  }

  // Check routes
  const routes = getRoutes();
  console.log(`\n${colors.cyan('Routes defined:')} ${routes.length}`);
  routes.forEach(r => {
    console.log(`  - ${r.id}: ${r.name} (Phase ${r.phase})`);
  });

  // Check test cases
  const tests = getTestCases();
  console.log(`\n${colors.cyan('Test cases:')} ${tests.length}`);
  tests.forEach(t => {
    console.log(`  - ${t.id}: ${t.name}`);
  });

  // GBOperatorHelper sync status
  console.log(colors.bold('\n=== GBOperatorHelper Integration ===\n'));
  const gbHelperPath = join(ROOT_DIR, '..', 'GBOperatorHelper');
  if (existsSync(gbHelperPath)) {
    console.log(colors.green('OK') + ' GBOperatorHelper found');

    const memMapPath = join(gbHelperPath, 'src', 'games', 'pokemon_gen3', 'memory_map.py');
    if (existsSync(memMapPath)) {
      console.log(colors.green('OK') + ' Memory map source available');
    }

    const statusPath = join(gbHelperPath, 'STATUS.md');
    if (existsSync(statusPath)) {
      const status = readFileSync(statusPath, 'utf-8');
      const phaseMatch = status.match(/Current Phase[:\s]+Phase (\d+)/i);
      if (phaseMatch) {
        console.log(`  Current Phase: ${phaseMatch[1]}`);
      }
    }
  } else {
    console.log(colors.yellow('!') + ' GBOperatorHelper not found at ../GBOperatorHelper');
  }

  console.log('');
}

/**
 * Progress command - detailed automation progress
 */
function progressCommand() {
  console.log(colors.bold('\n=== 100% Completion Progress ===\n'));

  const routes = getRoutes();
  const tests = getTestCases();

  // Phase breakdown
  const phases = {
    4: { name: 'Intro Sequence', routes: [], tests: [] },
    5: { name: 'First Gym', routes: [], tests: [] },
    6: { name: 'Main Story', routes: [], tests: [] },
    7: { name: 'Post-Game', routes: [], tests: [] },
    8: { name: '100% Completion', routes: [], tests: [] },
  };

  routes.forEach(r => {
    if (phases[r.phase]) {
      phases[r.phase].routes.push(r);
    }
  });

  tests.forEach(t => {
    if (phases[t.phase]) {
      phases[t.phase].tests.push(t);
    }
  });

  Object.entries(phases).forEach(([phase, data]) => {
    const routeCount = data.routes.length;
    const testCount = data.tests.length;
    const status = routeCount > 0 ? colors.green('*') : colors.dim('o');

    console.log(`${status} Phase ${phase}: ${data.name}`);
    console.log(`    Routes: ${routeCount}  Tests: ${testCount}`);
  });

  // Summary
  console.log(colors.bold('\n=== Summary ==='));
  console.log(`Total routes: ${routes.length}`);
  console.log(`Total tests: ${tests.length}`);

  const coverage = routes.length > 0 ? Math.round((routes.length / 20) * 100) : 0;
  console.log(`Estimated route coverage: ${coverage}%`);

  console.log('');
}

/**
 * Generate Lua script from route definition
 */
function generateLuaCommand(routeId, options) {
  console.log(colors.bold(`\n=== Generating Lua for: ${routeId} ===\n`));

  const route = loadJson(`data/routes/${routeId}.json`);
  if (!route) {
    console.log(colors.red(`Route not found: ${routeId}`));
    console.log('Available routes:');
    getRoutes().forEach(r => console.log(`  - ${r.id}`));
    return;
  }

  // Generate Lua from route
  const lines = [];
  lines.push('-- Generated by EmeraldMapInterfaceTool');
  lines.push(`-- Route: ${route.name}`);
  lines.push(`-- Generated: ${new Date().toISOString()}`);
  lines.push('');
  lines.push('local emu = require("emu")');
  lines.push('');
  lines.push('-- Button constants');
  lines.push('local BUTTON = {');
  lines.push('  A = 0, B = 1, SELECT = 2, START = 3,');
  lines.push('  RIGHT = 4, LEFT = 5, UP = 6, DOWN = 7,');
  lines.push('  R = 8, L = 9');
  lines.push('}');
  lines.push('');
  lines.push('local function pressButton(button, frames)');
  lines.push('  frames = frames or 6');
  lines.push('  emu:addKey(button)');
  lines.push('  emu:runFor(frames)');
  lines.push('  emu:clearKeys()');
  lines.push('  emu:runFor(3)');
  lines.push('end');
  lines.push('');
  lines.push('local function wait(frames)');
  lines.push('  emu:runFor(frames)');
  lines.push('end');
  lines.push('');
  lines.push(`-- Route: ${route.id}`);
  lines.push('local function run()');
  lines.push(`  print("Starting route: ${route.name}")`);
  lines.push('');

  // Convert steps to Lua
  route.steps.forEach((step, idx) => {
    lines.push(`  -- Step ${idx + 1}: ${step.description}`);

    if (step.inputs) {
      step.inputs.forEach(input => {
        if (input.wait) {
          lines.push(`  wait(${input.wait})`);
        } else if (input.button) {
          const btn = `BUTTON.${input.button.toUpperCase()}`;
          const hold = input.hold || 6;

          if (input.repeat) {
            lines.push(`  for i = 1, ${input.repeat} do`);
            lines.push(`    pressButton(${btn}, ${hold})`);
            if (input.wait) {
              lines.push(`    wait(${input.wait})`);
            }
            lines.push('  end');
          } else {
            lines.push(`  pressButton(${btn}, ${hold})`);
          }
        }
      });
    }
    lines.push('');
  });

  lines.push(`  print("Route complete: ${route.name}")`);
  lines.push('end');
  lines.push('');
  lines.push('-- Register callback');
  lines.push('callbacks:add("start", run)');

  const lua = lines.join('\n');

  // Write output
  const outputPath = join(ROOT_DIR, 'output', 'lua', `${routeId}.lua`);
  writeFileSync(outputPath, lua);

  console.log(colors.green('OK') + ` Generated: output/lua/${routeId}.lua`);
  console.log(`  Steps: ${route.steps.length}`);
  console.log(`  Checkpoints: ${route.checkpoints.length}`);

  if (options.print) {
    console.log(colors.dim('\n--- Generated Lua ---'));
    console.log(lua);
  }
}

/**
 * Test case export command
 */
function testExportCommand(testId) {
  const test = loadJson(`src/testing/test-cases/${testId}.json`);
  if (!test) {
    console.log(colors.red(`Test case not found: ${testId}`));
    console.log('Available test cases:');
    getTestCases().forEach(t => console.log(`  - ${t.id}`));
    return;
  }

  const outputPath = join(ROOT_DIR, 'output', 'tests', `${testId}.json`);
  writeFileSync(outputPath, JSON.stringify(test, null, 2));

  console.log(colors.green('OK') + ` Exported: output/tests/${testId}.json`);
}

/**
 * Sync command - sync with GBOperatorHelper
 */
function syncCommand() {
  console.log(colors.bold('\n=== Syncing with GBOperatorHelper ===\n'));

  const gbHelperPath = join(ROOT_DIR, '..', 'GBOperatorHelper');
  if (!existsSync(gbHelperPath)) {
    console.log(colors.red('X') + ' GBOperatorHelper not found');
    return;
  }

  // Read memory map from GBOperatorHelper
  const memMapPath = join(gbHelperPath, 'src', 'games', 'pokemon_gen3', 'memory_map.py');
  if (existsSync(memMapPath)) {
    console.log(colors.green('OK') + ' Memory map source found');
    console.log(colors.dim('  Manual sync required - Python to JSON conversion'));
  }

  // Check status files
  const statusPath = join(gbHelperPath, 'STATUS.md');
  if (existsSync(statusPath)) {
    const status = readFileSync(statusPath, 'utf-8');
    console.log(colors.green('OK') + ' STATUS.md found');

    // Extract current phase
    const phaseMatch = status.match(/Current Phase[:\s]+Phase (\d+)/i);
    if (phaseMatch) {
      console.log(`  GBOperatorHelper Phase: ${phaseMatch[1]}`);
    }
  }

  console.log(colors.yellow('\n! Sync complete - review output above'));
}

/**
 * Checklist command - show completion checklist for a category
 */
function checklistCommand(category) {
  console.log(colors.bold(`\n=== Completion Checklist: ${category || 'all'} ===\n`));

  const completionData = getCompletionData();

  if (completionData.length === 0) {
    console.log(colors.yellow('No completion data found in data/completion/'));
    return;
  }

  // If no category specified, list available categories
  if (!category) {
    console.log('Available categories:');
    completionData.forEach(d => {
      const completed = d.items ? d.items.filter(i => i.automationStatus === 'verified').length : 0;
      const total = d.items ? d.items.length : 0;
      console.log(`  - ${d.category}: ${completed}/${total} items`);
    });
    console.log('\nUse: node src/cli/index.js checklist <category>');
    return;
  }

  // Find the requested category
  const data = completionData.find(d => d.category === category);
  if (!data) {
    console.log(colors.red(`Category not found: ${category}`));
    console.log('Available categories:');
    completionData.forEach(d => console.log(`  - ${d.category}`));
    return;
  }

  // Display the checklist
  console.log(`Category: ${data.category}`);
  console.log(`Description: ${data.description}`);
  console.log(`Total items: ${data.totalItems || data.items.length}`);
  console.log('');

  // Status counts
  const statusCounts = {
    'verified': 0,
    'implemented': 0,
    'in-progress': 0,
    'not-started': 0,
    'blocked': 0
  };

  // Display items
  data.items.forEach(item => {
    const status = item.automationStatus || 'not-started';
    statusCounts[status] = (statusCounts[status] || 0) + 1;

    let statusIcon;
    switch (status) {
      case 'verified':
        statusIcon = colors.green('[V]');
        break;
      case 'implemented':
        statusIcon = colors.cyan('[I]');
        break;
      case 'in-progress':
        statusIcon = colors.yellow('[~]');
        break;
      case 'blocked':
        statusIcon = colors.red('[X]');
        break;
      default:
        statusIcon = colors.dim('[ ]');
    }

    console.log(`${statusIcon} ${item.name}`);
    if (item.description) {
      console.log(colors.dim(`    ${item.description}`));
    }
  });

  // Summary
  console.log(colors.bold('\n=== Summary ==='));
  console.log(`  Verified:    ${statusCounts['verified']}`);
  console.log(`  Implemented: ${statusCounts['implemented']}`);
  console.log(`  In Progress: ${statusCounts['in-progress']}`);
  console.log(`  Not Started: ${statusCounts['not-started']}`);
  console.log(`  Blocked:     ${statusCounts['blocked']}`);

  const total = data.items.length;
  const done = statusCounts['verified'] + statusCounts['implemented'];
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  console.log(`\n  Progress: ${pct}% (${done}/${total})`);
  console.log('');
}

// Main program
const program = new Command();

program
  .name('emerald-tool')
  .description('EmeraldMapInterfaceTool - Companion for GBOperatorHelper')
  .version('1.0.0');

program
  .command('status')
  .description('Show project status and integration health')
  .action(statusCommand);

program
  .command('progress')
  .description('Show detailed 100% completion progress')
  .action(progressCommand);

program
  .command('generate-lua <route>')
  .description('Generate Lua script from route definition')
  .option('-p, --print', 'Print generated Lua to console')
  .action(generateLuaCommand);

program
  .command('test-export <test>')
  .description('Export test case to output directory')
  .action(testExportCommand);

program
  .command('sync')
  .description('Sync data with GBOperatorHelper')
  .action(syncCommand);

program
  .command('checklist [category]')
  .description('Show completion checklist (optional: specify category)')
  .action(checklistCommand);

program.parse();
