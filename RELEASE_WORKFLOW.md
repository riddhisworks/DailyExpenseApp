# Spendary Release Workflow

This document explains how to use the automated CI/CD pipeline.

## 🚀 Quick Start

### 1️⃣ First-Time Setup

```bash
# Install Fastlane dependencies
cd android && bundle install && cd ..

# Set up Git hooks
cp scripts/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit

# Verify setup
bundle exec fastlane --version
```

### 2️⃣ Configure GitHub Secrets

Go to **Settings → Secrets and variables → Actions** and add:

**Android Secrets:**
```bash
# Generate base64 keystore
base64 -i android/app/release.keystore | pbcopy

# Add to GitHub:
ANDROID_KEYSTORE_BASE64: (paste from clipboard)
ANDROID_KEYSTORE_PASSWORD: dailyexpense2026
ANDROID_KEY_ALIAS: spendary-key
ANDROID_KEY_PASSWORD: dailyexpense2026
```

**Google Play Service Account:**
1. Go to [Google Play Console](https://play.google.com/console) → Setup → API access
2. Create service account → Download JSON key
3. Encode and add to GitHub:
```bash
base64 -i google-play-service-account.json | pbcopy
# Add as: GOOGLE_PLAY_SERVICE_ACCOUNT
```

**Optional (for notifications):**
```bash
SLACK_WEBHOOK_URL: https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

## 📋 Development Workflow

### Feature Development
```bash
# 1. Create feature branch from develop
git checkout develop
git pull
git checkout -b feature/your-feature-name

# 2. Make changes and commit
git add .
git commit -m "feat: add new feature"

# 3. Push and create PR to develop
git push origin feature/your-feature-name
```

**What happens:** CI runs (lint, tests, build check)

### Deploy to Staging (Internal Testing)
```bash
# 1. Merge PR to develop
# GitHub will auto-merge or you merge manually

# 2. Push to develop triggers staging deployment
git checkout develop
git pull
git push
```

**What happens:** 
- ✅ CI runs
- ✅ AAB builds
- ✅ Uploads to Google Play Internal Testing
- ✅ Notification sent

### Closed Testing (Required for new Play Console accounts)

Google Play requires at least `12` opted-in testers for `14` consecutive days
before production access is granted for new accounts.

Recommended flow for V2:
1. Use the `release/2.0.0` branch for stabilization.
2. Upload the release AAB to the **Closed testing** track in Play Console.
3. Invite at least `12` testers and ensure they opt in.
4. Keep the track active for `14` continuous days.
5. Archive evidence (tester count screenshots, build number, dates).

### Production Release
```bash
# 1. Create release branch
git checkout develop
git pull
git checkout -b release/1.1.0

# 2. Bump version
node scripts/increment-version.js minor  # or major/patch
git add .
git commit -m "chore: bump version to 1.1.0"

# 3. Merge to main
git checkout main
git merge release/1.1.0

# 4. Create tag
git tag -a v1.1.0 -m "Release version 1.1.0"
git push origin main --tags
```

**What happens:**
- ⏸️ Manual approval required (GitHub environment protection)
- ✅ Production build
- ✅ Uploads to Google Play with 10% rollout
- ✅ Creates GitHub Release with changelog
- ✅ Notification sent

**Note for new Play Console accounts:**
Complete the Closed Testing requirement (12 testers, 14 days) before
requesting production access.

### Promote to 100%
```bash
cd android
bundle exec fastlane promote
```

## 🔄 Version Bumping

```bash
# Patch (1.0.0 → 1.0.1) - Bug fixes
node scripts/increment-version.js patch

# Minor (1.0.0 → 1.1.0) - New features
node scripts/increment-version.js minor

# Major (1.0.0 → 2.0.0) - Breaking changes
node scripts/increment-version.js major

# Custom version
node scripts/increment-version.js 1.5.3
```

## 📝 Changelog Generation

```bash
# Auto-generate from commits
node scripts/generate-changelog.js

# Uses conventional commits:
# feat: New feature
# fix: Bug fix
# chore: Maintenance
```

## 🧪 Testing Locally

```bash
# Run all tests
npm test

# Lint code
npm run lint

# Type check
npx tsc --noEmit

# Build Android debug
cd android && ./gradlew assembleDebug

# Build Android release
cd android && bundle exec fastlane build_release
```

## 🚨 Rollback Procedure

### If release has issues:

**Option 1: Halt rollout (Google Play)**
1. Go to Play Console → Production → Manage
2. Click "Pause rollout"

**Option 2: Revert to previous version**
```bash
# 1. Find previous working tag
git tag -l

# 2. Create hotfix from that tag
git checkout v1.0.0
git checkout -b hotfix/1.0.1

# 3. Fix issue and commit
git add .
git commit -m "fix: critical bug"

# 4. Merge to main and tag
git checkout main
git merge hotfix/1.0.1
git tag -a v1.0.1 -m "Hotfix: critical bug"
git push origin main --tags
```

## 📊 Monitoring

### Check CI/CD Status
- GitHub: **Actions** tab
- Build logs: Click on workflow run

### Check Deployments
- **Staging:** [Play Console Internal Testing](https://play.google.com/console)
- **Production:** [Play Console Production](https://play.google.com/console)

### Check Rollout Progress
1. Play Console → Production
2. See "Active releases" section
3. View rollout percentage and crash rates

## 🔒 Security Checklist

- [ ] Never commit `.keystore` files
- [ ] Never commit `.env` files with secrets
- [ ] Rotate keystore passwords after team changes
- [ ] Review Dependabot PRs weekly
- [ ] Check npm audit results
- [ ] Review secret scanning alerts

## 📱 Release Checklist

Before creating a tag:

- [ ] All tests pass: `npm test`
- [ ] No lint errors: `npm run lint`
- [ ] Version bumped correctly
- [ ] Changelog updated
- [ ] Tested on real device
- [ ] Staging deployment successful
- [ ] No critical bugs in staging

## 🆘 Troubleshooting

### "Keystore not found" error
```bash
# Verify secret is set correctly
echo $ANDROID_KEYSTORE_BASE64 | base64 -d > test.keystore
# Should create valid keystore file
```

### "Insufficient permissions" on Play Console
- Check service account has "Release Manager" role
- Verify JSON key is correctly encoded in secrets

### Build failing on CI but works locally
- Clear Gradle cache: `cd android && ./gradlew clean`
- Check Node.js version matches (20.x)
- Check Java version matches (17)

### Failed to upload to Play Store
- Ensure version code is incremented
- Check app is created in Play Console
- Verify service account permissions

## 📞 Support

- **GitHub Issues:** Report bugs and feature requests
- **Slack:** #spendary-dev (if configured)
- **Documentation:** Check CI_CD_COMPLETE_GUIDE.md

---

**Last Updated:** February 6, 2026  
**Pipeline Version:** 1.0.0
