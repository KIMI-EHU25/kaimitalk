#!/usr/bin/env node
'use strict';

// Picks whether "today" gets a contribution entry. Days are random per
// month rather than every day, but each month is guaranteed at least
// MIN_DAYS_PER_MONTH contribution days — forced near month-end if the
// random draws haven't hit the minimum yet.

const fs = require('fs');
const path = require('path');

const STATE_PATH = path.join(__dirname, '..', '.github', 'contribution-state.json');
const LOG_PATH = path.join(__dirname, '..', 'CONTRIBUTIONS.md');

const MIN_DAYS_PER_MONTH = 3;
const CONTRIBUTION_CHANCE = 0.35;

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function decide(today, state) {
  const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const doneDays = state[monthKey] || [];
  const day = today.getDate();
  const totalDays = daysInMonth(today.getFullYear(), today.getMonth());
  const remainingAfterToday = totalDays - day;
  const stillNeeded = MIN_DAYS_PER_MONTH - doneDays.length;

  if (doneDays.includes(day)) {
    return { contribute: false, monthKey, doneDays };
  }

  const mustForce = stillNeeded > 0 && remainingAfterToday < stillNeeded;
  const contribute = mustForce || Math.random() < CONTRIBUTION_CHANCE;
  return { contribute, monthKey, doneDays };
}

function main() {
  const today = new Date();
  const state = loadState();
  const { contribute, monthKey, doneDays } = decide(today, state);
  const stamp = today.toISOString().slice(0, 10);

  if (!contribute) {
    console.log(`No contribution for ${stamp}.`);
    return;
  }

  fs.appendFileSync(LOG_PATH, `- ${stamp}\n`);

  state[monthKey] = [...doneDays, today.getDate()].sort((a, b) => a - b);
  saveState(state);

  console.log(`Contribution recorded for ${stamp} (${monthKey} now has ${state[monthKey].length} day(s)).`);
}

main();
