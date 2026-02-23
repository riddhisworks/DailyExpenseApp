# Spendary Weekly Release Checklist

Use this checklist for each weekly production release after V2 access is granted.

## 1) Scope and Readiness

- [ ] Release scope agreed and small
- [ ] All changes merged to `develop`
- [ ] No Sev-1 or Sev-2 open defects

## 2) Cut Release Branch

- [ ] Create `release/x.y.z` from `develop`
- [ ] Bump version (patch/minor)
- [ ] Generate changelog
- [ ] Tag RC if needed (`vX.Y.Z-rc.1`)

## 3) QA and Stabilization

- [ ] Smoke test on real device
- [ ] Regression for critical flows
- [ ] Verify notifications and data persistence

## 4) Production Release

- [ ] Merge `release/x.y.z` -> `main`
- [ ] Tag `vX.Y.Z`
- [ ] Approve production workflow
- [ ] Start staged rollout (10% -> 25% -> 50% -> 100%)

## 5) Post-Release

- [ ] Monitor crashes and ANRs
- [ ] Promote rollout to 100% if stable
- [ ] Record release notes and incident log
