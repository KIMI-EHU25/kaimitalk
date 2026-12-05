# Changelog

Small, incremental notes on front-end changes.

## 2026-12-05
- Housekeeping: added `scripts/contrib/schedule.py` to drive a monthly
  activity schedule instead of running every day. Each month now gets a
  randomly chosen set of active days (at least 3), generated once per
  month and persisted in `scripts/contrib/state.json`.
