# Spendary V3 Sprint Plan

Date: 25 February 2026
Target release window: May 2026 (12 weeks)
Target version: 3.0.0

## V3 Product Theme

Automation-first personal finance assistant:

- Faster logging with voice input
- Intelligent reminders and spending suggestions
- One-tap actions from quick actions and notification actions
- Learning loop from user feedback (accept/dismiss/edit)

## Delivery Model

- Sprint length: 2 weeks
- Total sprints: 6
- Release train: `3.0.0-beta` -> `3.0.0-rc` -> `3.0.0`
- Feature rollout: behind feature flags, staged rollout

## Roles (fill in)

- Product Owner:
- Release Manager:
- Dev Lead:
- Mobile Engineer(s):
- QA Lead:
- Data/ML Engineer (rules + scoring):

## Guardrails

- No degradation in core add-expense flow speed
- Privacy-first defaults for voice and behavior analytics
- Every automation feature must include user override/edit controls
- All smart suggestions must be explainable in UI (why user got it)

## Sprint 0 (Prep Week) — V2 Freeze + V3 Foundation

Focus: lock V2 and set up V3 execution rails

Tickets:

- [V3-001] Freeze V2 scope to P0/P1 bugs only
- [V3-002] Create `release/2.0.0` and define hotfix policy
- [V3-003] Add V3 feature flags (`voice_input`, `smart_suggestions`, `notif_actions`)
- [V3-004] Baseline telemetry schema for automation funnels
- [V3-005] Define V3 KPI dashboard (activation, suggestion accept rate, time-to-log)

Exit criteria:

- V2 freeze approved
- V3 feature flags merged behind defaults off
- Telemetry events visible in internal dashboard

## Sprint 1 (Weeks 1-2) — Automation Infrastructure

Focus: events, actions, and scheduling engine skeleton

Tickets:

- [V3-101] Implement event taxonomy for add/edit/delete expense and reminder interactions
- [V3-102] Build local rules engine scaffold (condition -> score -> recommendation)
- [V3-103] Add notification action deep links (`Add now`, `Snooze`, `Mark done`)
- [V3-104] Add quick action entry points from app home/dashboard
- [V3-105] Add experiment framework hooks for A/B rollouts
- [V3-106] Add automated tests for notification action routing

Exit criteria:

- Notification actions execute correct in-app routes
- Rules engine supports at least 3 rule types with tests
- CI includes new automation test suite

## Sprint 2 (Weeks 3-4) — Voice Input MVP

Focus: voice capture and parsing into draft expenses

Tickets:

- [V3-201] Add voice capture UI in add-expense flow
- [V3-202] Implement speech-to-structured parser (`amount`, `merchant`, `category`, `date`)
- [V3-203] Add confidence score and inline correction UX
- [V3-204] Add fallback flow when speech parsing fails
- [V3-205] Add analytics for voice success/failure reasons
- [V3-206] Unit + integration tests for parser edge cases

Exit criteria:

- Voice flow creates editable draft expense in under 10 seconds median
- Parser confidence shown with correction options
- Voice error rate baseline established

## Sprint 3 (Weeks 5-6) — Intelligent Reminder Engine

Focus: behavior-based reminders and recurring detection

Tickets:

- [V3-301] Detect likely recurring expenses from history
- [V3-302] Generate reminder recommendations (time/day/context)
- [V3-303] Build reminder ranking logic with suppression windows
- [V3-304] Add user controls: `mute`, `reduce frequency`, `never suggest`
- [V3-305] Add explainability text for each reminder suggestion
- [V3-306] Add test fixtures for high/medium/low activity users

Exit criteria:

- Reminder precision meets internal target in test cohort
- Users can fully control reminder frequency and opt-out
- Explainability present for all reminder cards

## Sprint 4 (Weeks 7-8) — Intelligent Suggestions + One-Tap Actions

Focus: suggest and apply actions from notifications and quick actions

Tickets:

- [V3-401] Suggest missing entries (likely forgotten recurring spend)
- [V3-402] Suggest category corrections based on behavior patterns
- [V3-403] Add one-tap apply from notification action buttons
- [V3-404] Add one-tap apply from dashboard quick actions
- [V3-405] Add undo support for all automated apply actions
- [V3-406] Add conversion metrics: viewed -> acted -> confirmed

Exit criteria:

- Suggestion accept/dismiss tracked end-to-end
- One-tap actions complete without opening full form when possible
- Undo available and validated by tests

## Sprint 5 (Weeks 9-10) — Personalization + Safety

Focus: model/rules adaptation and quality controls

Tickets:

- [V3-501] Add feedback learning loop from accept/edit/dismiss outcomes
- [V3-502] Implement per-user threshold tuning for notification frequency
- [V3-503] Add anomaly guardrails (avoid repetitive/low-value prompts)
- [V3-504] Add fairness checks across spend categories/time windows
- [V3-505] Add offline behavior for queued suggestions/actions
- [V3-506] Add regression pack for automation decision consistency

Exit criteria:

- Suggestion quality improves vs Sprint 4 baseline
- Spam-like notification patterns reduced below threshold
- Offline queue sync behavior validated

## Sprint 6 (Weeks 11-12) — Hardening + Release

Focus: reliability, rollout, and go-live readiness

Tickets:

- [V3-601] End-to-end test pass for voice -> suggestion -> action flows
- [V3-602] Performance profiling for add-expense and notification handlers
- [V3-603] Crash and ANR audit for new V3 paths
- [V3-604] Staged rollout playbook and rollback automation
- [V3-605] Prepare release notes, in-app education, and support runbook
- [V3-606] Define post-launch KPI review cadence

Exit criteria:

- RC build approved with no Sev-1/Sev-2 defects
- Rollback runbook validated in rehearsal
- Launch criteria signed off by Product, QA, and Engineering

## V3 KPIs (Launch Gates)

- >= 25% of expenses logged via voice in eligible cohort
- >= 30% suggestion acceptance rate (notification + quick actions)
- >= 20% reduction in missed recurring expenses
- >= 99.5% crash-free sessions for V3-enabled users
- Median time-to-log expense <= 10 seconds for voice-assisted flow

## Dependencies and Risks

Dependencies:

- Stable notification delivery across Android versions
- Speech engine accuracy for regional accents/noisy environment
- Reliable local data patterns for meaningful suggestions

Risks and mitigations:

- Risk: low trust in automation -> Mitigation: explainability + undo + easy opt-out
- Risk: noisy reminders -> Mitigation: suppression windows + per-user tuning
- Risk: parser errors -> Mitigation: confidence thresholds + editable drafts

## Definition of Done (V3 Features)

- Feature flag support with safe default off
- Unit + integration coverage for critical paths
- Telemetry events documented and verified
- User-facing controls for automation behavior
- Release notes and runbook updated
