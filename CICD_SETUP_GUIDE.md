# 🚀 CI/CD Setup for Automated Play Store Deployment

This guide will set up automated deployments to Google Play Store using GitHub Actions.

---

## 📋 Overview

Once configured, your workflow will be:

1. **Push to `develop`** → Auto-deploy to Internal Testing
2. **Create tag `v1.x.x`** → Deploy to Production (with approval)
3. **All PRs** → Run tests and build checks

For **new Play Console accounts**, production requires:
- Minimum `12` opted-in testers
- Closed testing for at least `14` consecutive days

---

## ✅ Step-by-Step Setup

### Step 1: Create GitHub Repository

```bash
# Navigate to project
cd /Users/Riddhi/projects/react-native/DailyExpenseApp

# Check current status
git status

# Add all CI/CD files
git add .

# Commit everything
git commit -m "feat: complete CI/CD pipeline implementation

- Add GitHub Actions workflows (CI, staging, production, security)
- Add Fastlane configuration for automated deployments
- Add automation scripts (version bump, changelog)
- Add comprehensive documentation
- Configure git hooks for secret protection"

# Create GitHub repo (do this on github.com):
# 1. Go to https://github.com/new
# 2. Repository name: Spendary
# 3. Description: Smart expense tracking app for daily budget management
# 4. Public or Private: Your choice
# 5. Do NOT initialize with README (we already have one)
# 6. Click "Create repository"

# Add GitHub remote (replace YOUR-USERNAME)
git remote add origin https://github.com/YOUR-USERNAME/Spendary.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main

# Create develop branch
git checkout -b develop
git push -u origin develop

# Switch back to main
git checkout main
```

---

### Step 2: Configure GitHub Secrets

Go to your repository on GitHub:
**Settings → Secrets and variables → Actions → New repository secret**

Add these secrets:

#### 1. Android Keystore (Base64 Encoded)

```bash
# Encode your keystore
cd /Users/Riddhi/projects/react-native/DailyExpenseApp
base64 -i android/app/release.keystore | pbcopy
```

**On GitHub:**
- Name: `ANDROID_KEYSTORE_BASE64`
- Value: (Paste from clipboard)

#### 2. Keystore Password

- Name: `ANDROID_KEYSTORE_PASSWORD`
- Value: `dailyexpense2026`

#### 3. Key Alias

- Name: `ANDROID_KEY_ALIAS`
- Value: `spendary-key`

#### 4. Key Password

- Name: `ANDROID_KEY_PASSWORD`
- Value: `dailyexpense2026`

#### 5. Google Play Service Account (Required for deployment)

**UPDATED PROCESS (Feb 2026)** - Google now requires creating service accounts directly in Google Cloud Console:

**A. Create Service Account (Google Cloud Console)**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select or create a project for Google Play
3. Navigate to **IAM & Admin → Service Accounts**
4. Click **+ CREATE SERVICE ACCOUNT**
5. Enter details:
   - Name: `spendary-deploy`
   - ID: `spendary-deploy` (auto-generated)
   - Description: `Automated Play Store deployment service account`
6. Click **CREATE AND CONTINUE**
7. Skip role selection (Play Console handles this) → **CONTINUE** → **DONE**

**B. Generate JSON Key**

1. Click on the service account you just created
2. Go to **KEYS** tab
3. Click **ADD KEY → Create new key**
4. Select **JSON** format
5. Click **CREATE**
6. JSON file downloads (e.g., `dailyexpenseapp-xxxxx.json`)
7. **Save this file securely!** (You'll need it for GitHub Secrets)

**C. Grant Permissions in Play Console**

1. Go to [Google Play Console](https://play.google.com/console)
2. Navigate to **Setup → API access**
3. You should see your service account listed under "Service accounts"
   - If not: Click **Link a service account** and enter the email
   - Email format: `spendary-deploy@PROJECT_ID.iam.gserviceaccount.com`
4. Click **Grant access** next to the service account
5. Select permissions:
   - **App permissions:** Select your app or "All apps"
   - **Account permissions:** 
     - ✅ Releases → Create and edit releases
     - ✅ Releases → Rollout releases to production
     - Or choose **Admin (all permissions)** for full access
6. Click **Invite user** → **Send invitation**
7. Click **Done**

**D. Encode and Add to GitHub Secrets**

```bash
# Encode the downloaded JSON file
cd ~/Downloads
base64 -i dailyexpenseapp-*.json | pbcopy
# Or with your specific filename:
base64 -i spendary-deploy-xxxxx.json | pbcopy
```

**On GitHub:**
- Go to: https://github.com/riddhisworks/DailyExpenseApp/settings/secrets/actions
- Name: `GOOGLE_PLAY_SERVICE_ACCOUNT`
- Value: (Paste the base64 encoded content)

**Security Notes:**
- ⚠️ Never commit the JSON file to git (already in .gitignore)
- ⚠️ Store the JSON file in a secure password manager
- ⚠️ Base64 encoding is for GitHub Secrets only - it's not encryption
- ✅ The CI/CD workflow will decode it automatically during deployment

#### 6. Optional: Slack Notifications

If you want Slack notifications:

1. Create Slack webhook: https://api.slack.com/messaging/webhooks
2. Add to GitHub:
   - Name: `SLACK_WEBHOOK_URL`
   - Value: `https://hooks.slack.com/services/YOUR/WEBHOOK/URL`

---

### Step 3: Set Up GitHub Environment Protection

This adds manual approval for production deployments:

1. Go to **Settings → Environments**
2. Click **New environment**
3. Name: `production`
4. Click **Configure environment**
5. Check **Required reviewers**
6. Add yourself as reviewer
7. Click **Save protection rules**

---

### Step 4: Create Your App on Play Console

Before the CI/CD can deploy, you need to create the app listing:

1. Go to [Google Play Console](https://play.google.com/console)
2. Click **Create app**
3. Fill in details:
   - App name: **Spendary**
   - Default language: **English (United States)**
   - App or game: **App**
   - Free or paid: **Free**
4. Accept declarations
5. Click **Create app**

**Complete required sections:**
- App access (no restrictions)
- Ads (no ads)
- Content rating (complete questionnaire)
- Target audience (18+)
- Data safety (see PLAY_STORE_UPLOAD.md)

**Create Internal Testing Track:**
1. Go to **Testing → Internal testing**
2. Click **Create new release**
3. Click **Upload** and select your AAB file: `android/app/build/outputs/bundle/release/app-release.aab`
4. Add release notes: "Initial test release"
5. Click **Save**
6. Click **Review release**
7. Click **Start rollout to Internal testing**

**Create Closed Testing Track (Required for new accounts):**
1. Go to **Testing → Closed testing**
2. Create a new release and upload your AAB
3. Create a tester list with at least `12` testers
4. Send invitations and confirm opt-in
5. Keep the release active for `14` continuous days
6. Capture evidence (dates, tester count, build number)

This creates the app and allows future CI/CD deployments.

---

### Step 5: Test the CI/CD Pipeline

#### Test 1: CI Pipeline (Pull Request)

```bash
# Create a test feature branch
git checkout develop
git pull
git checkout -b feature/test-cicd

# Make a small change
echo "# CI/CD Test" >> README.md

# Commit and push
git add README.md
git commit -m "feat: test CI/CD pipeline"
git push origin feature/test-cicd

# Go to GitHub and create a Pull Request to develop
# Watch the CI workflow run automatically!
```

**Expected result:**
- ✅ Lint & Type Check runs
- ✅ Unit Tests run
- ✅ Android Build Check runs
- ✅ PR size check runs

#### Test 2: Staging Deployment (Internal Testing)

```bash
# Merge the PR on GitHub or:
git checkout develop
git merge feature/test-cicd
git push origin develop

# Watch GitHub Actions → cd-staging.yml runs automatically!
```

**Expected result:**
- ✅ Builds release AAB
- ✅ Uploads to Google Play Internal Testing
- ✅ Version code auto-incremented
- ✅ Notification sent (if Slack configured)

#### Test 3: Production Deployment

```bash
# Ensure you're on main branch
git checkout main
git pull

# Merge develop
git merge develop

# Bump version
node scripts/increment-version.js patch

# Commit version bump
git add .
git commit -m "chore: bump version to 1.0.1"

# Create tag
git tag -a v1.0.1 -m "Release version 1.0.1

Features:
- Initial production release
- Expense and income tracking
- Daily reminders
- Summary reports
- Onboarding screens"

# Push tag
git push origin main --tags

# Go to GitHub → Actions tab
# You'll see cd-production.yml waiting for approval
# Click "Review deployments" → Approve
# Watch it deploy to Play Store!
```

**Expected result:**
- ✅ Waits for manual approval
- ✅ Builds production AAB
- ✅ Uploads to Play Store (10% rollout)
- ✅ Creates GitHub Release
- ✅ Generates changelog
- ✅ Sends notification

---

## 🔄 Daily Workflow After Setup

### Adding New Features

```bash
# Start from develop
git checkout develop
git pull

# Create feature branch
git checkout -b feature/add-categories

# Make changes...
# ... code, code, code ...

# Commit
git add .
git commit -m "feat: add expense categories"

# Push
git push origin feature/add-categories

# Create PR on GitHub → CI runs automatically
# After approval, merge to develop → Auto-deploys to Internal Testing!
```

### Releasing to Production

```bash
# Ensure everything is tested in staging
# Check Internal Testing has no issues

# 1. Bump version
node scripts/increment-version.js minor  # 1.0.1 → 1.1.0

# 2. Generate changelog
node scripts/generate-changelog.js

# 3. Commit changes
git checkout main
git merge develop
git add .
git commit -m "chore: release 1.1.0"

# 4. Create tag
git tag -a v1.1.0 -m "Release 1.1.0"

# 5. Push
git push origin main --tags

# 6. Approve on GitHub when prompted
# 7. Monitor rollout in Play Console

# After 24-48 hours with no issues:
cd android
bundle exec fastlane promote  # Promotes from 10% to 100%
```

---

## 🎯 Complete Setup Checklist

### GitHub Setup
- [ ] GitHub repository created
- [ ] Code pushed to `main` branch
- [ ] `develop` branch created and pushed
- [ ] All workflow files in `.github/workflows/` directory

### GitHub Secrets Configured
- [ ] `ANDROID_KEYSTORE_BASE64` added
- [ ] `ANDROID_KEYSTORE_PASSWORD` added
- [ ] `ANDROID_KEY_ALIAS` added
- [ ] `ANDROID_KEY_PASSWORD` added
- [ ] `GOOGLE_PLAY_SERVICE_ACCOUNT` added
- [ ] `SLACK_WEBHOOK_URL` added (optional)

### GitHub Environment
- [ ] `production` environment created
- [ ] Required reviewers added (yourself)

### Play Console Setup
- [ ] Google Play Developer account created ($25 paid)
- [ ] Service account created in Google Cloud
- [ ] Service account granted "Release Manager" role
- [ ] App created in Play Console
- [ ] Internal Testing track created
- [ ] First AAB manually uploaded to create app

### Local Setup
- [ ] Fastlane installed: `cd android && bundle install --path vendor/bundle`
- [ ] Git hooks installed: `./scripts/quick-setup.sh` ran
- [ ] All scripts executable

### Testing
- [ ] CI pipeline tested (PR to develop)
- [ ] Staging deployment tested (push to develop)
- [ ] Production deployment tested (create tag)

---

## 📊 Monitoring Your Deployments

### GitHub Actions
- **View runs:** Repository → Actions tab
- **Download artifacts:** Click on workflow run → Artifacts section
- **View logs:** Click on workflow run → Click on job → Expand steps

### Google Play Console
- **Internal Testing:** Testing → Internal testing → View releases
- **Production:** Production → View releases
- **Rollout status:** Production → See active release percentage
- **Crash reports:** Quality → Android vitals

### Slack (if configured)
- Notifications sent automatically:
  - ✅ Staging deployment success
  - ✅ Production deployment success
  - ❌ Deployment failures

---

## 🚨 Troubleshooting

### Issue: "Keystore not found" in CI

**Check:**
```bash
# Verify secret is valid
echo "ANDROID_KEYSTORE_BASE64 from GitHub Secrets" | base64 -d > test.keystore
file test.keystore
# Should output: Java KeyStore
```

**Fix:** Re-encode and update secret

### Issue: "Unauthorized" when uploading to Play Store

**Causes:**
- Service account doesn't have Release Manager role
- Wrong JSON key in secrets
- App doesn't exist in Play Console yet

**Fix:**
1. Verify service account role in Play Console
2. Re-download JSON key and re-encode
3. Ensure app was created manually first

### Issue: "Version conflict"

**Cause:** Version code already used

**Fix:**
- Fastlane auto-increments on staging
- For manual builds, increment in `android/app/build.gradle`:
```gradle
versionCode 2  // Increment this
```

### Issue: Workflow doesn't trigger

**Check:**
1. Workflow files are in `.github/workflows/`
2. Branch names match (main, develop)
3. GitHub Actions is enabled (Settings → Actions)

---

## 🎉 Success Indicators

When everything is working:

1. **PR created** → CI runs automatically ✅
2. **PR merged to develop** → Deploys to Internal Testing ✅
3. **Tag created** → Waits for approval ✅
4. **Approval granted** → Deploys to Production (10%) ✅
5. **GitHub Release created** with changelog ✅
6. **Slack notification** received ✅
7. **Play Console** shows new release ✅

---

## 📚 Additional Resources

- **Complete Guide:** [CI_CD_COMPLETE_GUIDE.md](CI_CD_COMPLETE_GUIDE.md)
- **Daily Workflow:** [RELEASE_WORKFLOW.md](RELEASE_WORKFLOW.md)
- **Play Store Upload:** [PLAY_STORE_UPLOAD.md](PLAY_STORE_UPLOAD.md)
- **Production Checklist:** [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md)

---

## 🎯 Quick Commands Reference

```bash
# Setup
./scripts/quick-setup.sh

# Version bumping
node scripts/increment-version.js patch  # 1.0.0 → 1.0.1
node scripts/increment-version.js minor  # 1.0.0 → 1.1.0
node scripts/increment-version.js major  # 1.0.0 → 2.0.0

# Changelog
node scripts/generate-changelog.js

# Local build
cd android && bundle exec fastlane build_release

# Deploy to staging (manual)
cd android && bundle exec fastlane beta

# Deploy to production (manual)
cd android && bundle exec fastlane production

# Promote rollout to 100%
cd android && bundle exec fastlane promote

# Check workflow status
# Visit: https://github.com/YOUR-USERNAME/Spendary/actions
```

---

**Ready to automate! 🚀**

Start with Step 1 above to create your GitHub repository and configure secrets.
