# Spendary V2 Sprint Plan

Date: 23 February 2026
Target release: 2.0.0

## Goals

- Deliver V2 must-have features
- Maintain zero Sev-1/Sev-2 defects at release
- Meet Play Console closed testing compliance

## Team Roles (fill in)

- Release Manager:
- QA Lead:
- Dev Lead:
- Mobile Engineer(s):
- Design/UX:

## Sprint 1 (23 Feb - 01 Mar)

Focus: core data model changes and recurring expenses

- Implement recurring expenses data model and UI
- Add category management (create/edit/reorder)
- Define budget goals data model
- Unit tests for store changes

Exit criteria:
- Recurring expenses and category management merged to `develop`
- Unit tests green, lint and type checks green

## Sprint 2 (02 Mar - 08 Mar)

Focus: budgeting, search, and export

- Budget goals and alerts per category
- Search and filter by date/category/amount
- CSV export and import
- Backup/restore to local file

Exit criteria:
- All must-have features merged to `develop`
- App passes regression on Android devices

## Stabilization (09 Mar - 23 Mar)

Focus: defects, performance, compliance evidence

- Branch `release/2.0.0` created
- Closed testing track active
- Tester count evidence captured daily
- Performance and memory checks

Exit criteria:
- 14-day closed testing complete
- No open Sev-1/Sev-2 defects

## Pre-Production Checklist

- Release notes ready
- Changelog generated
- Rollback plan verified
- Staged rollout plan confirmed

## Weekly Release Cadence (post V2 launch)

- Day 1: Cut `release/x.y.z` from `develop`, version bump
- Day 2-3: QA and targeted fixes only
- Day 4: Merge to `main`, tag, staged rollout
- Day 5: Monitor and promote to 100% if stable
