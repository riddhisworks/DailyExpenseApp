# Spendary V3 Milestone Checklist

Date: 25 February 2026
Version target: 3.0.0

## Milestone M0 — Program Setup (Sprint 0)

- [ ] V2 freeze declared (P0/P1 only)
- [ ] V3 scope approved and documented
- [ ] Feature flags created and wired
- [ ] V3 KPI dashboard live
- [ ] Risk register and mitigation owners assigned

## Milestone M1 — Automation Core Ready (End Sprint 1)

- [ ] Event schema finalized and versioned
- [ ] Rules engine scaffold merged with tests
- [ ] Notification action deep links verified on Android/iOS
- [ ] Quick action entry points merged
- [ ] Experiment toggles available for staged testing

## Milestone M2 — Voice MVP Beta (End Sprint 2)

- [ ] Voice capture integrated in add-expense flow
- [ ] Parser supports amount/merchant/category/date
- [ ] Confidence scoring + correction UX shipped
- [ ] Voice fallback flow implemented
- [ ] Voice funnel analytics complete

## Milestone M3 — Intelligent Reminder Beta (End Sprint 3)

- [ ] Recurring expense detection live behind flag
- [ ] Reminder suggestion generation + ranking active
- [ ] Notification fatigue controls available
- [ ] Suggestion explainability text available
- [ ] Reminder quality benchmark met in beta cohort

## Milestone M4 — Intelligent Actions Beta (End Sprint 4)

- [ ] Suggestion cards generated for missed entries and category fixes
- [ ] One-tap apply from notification actions works
- [ ] One-tap apply from quick actions works
- [ ] Undo for all auto-apply paths implemented
- [ ] End-to-end conversion telemetry validated

## Milestone M5 — Personalization Stable (End Sprint 5)

- [ ] Feedback loop adjusts suggestion ranking per user
- [ ] Adaptive notification frequency in place
- [ ] Repetition and low-value prompts suppressed
- [ ] Offline queue behavior validated
- [ ] Regression suite for automation logic green

## Milestone M6 — Release Ready (End Sprint 6)

- [ ] V3 RC build signed off
- [ ] E2E automation journeys green
- [ ] Performance targets met
- [ ] Crash/ANR thresholds met
- [ ] Rollout + rollback runbook tested
- [ ] Support documentation and release notes complete

## Automated Delivery Checklist (CI/CD)

- [ ] PR checks: lint, typecheck, unit tests, changed-path integration tests
- [ ] Nightly job: full regression + artifact publish
- [ ] Release job: version bump, changelog, signed build, staged rollout
- [ ] Post-release monitor: crash spike, ANR spike, notification delivery failures
- [ ] Auto rollback trigger thresholds configured

## KPI Readiness Checklist

- [ ] Voice adoption metric available
- [ ] Suggestion acceptance metric available
- [ ] Missed recurring reduction metric available
- [ ] Time-to-log metric available
- [ ] Crash-free sessions segmented by feature-flag cohort

## Go/No-Go Decision Template

Go if all are true:

- [ ] No open Sev-1 and no unapproved Sev-2 defects
- [ ] RC metrics meet agreed launch thresholds
- [ ] Rollback tested in rehearsal within target recovery time
- [ ] Product + QA + Engineering sign-off completed

No-Go if any are true:

- [ ] Critical action flow fails in production-like test
- [ ] Notification delivery instability persists
- [ ] Suggestion quality below minimum threshold
- [ ] Observability gaps prevent safe rollout decisions
