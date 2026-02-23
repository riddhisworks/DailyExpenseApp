# Complete CI/CD Pipeline for Spendary React Native App
## Production-Grade Automation Guide

**Version:** 1.0.0  
**Last Updated:** February 6, 2026  
**Author:** DevOps Architecture Team  
**Reviewed:** Production Ready ✅

---

## Table of Contents

1. [Overview](#1-overview)
2. [Repository Structure](#2-repository-structure)
3. [Branching Strategy](#3-branching-strategy)
4. [Environment Setup](#4-environment-setup)
5. [CI Pipeline](#5-ci-pipeline)
6. [CD Pipeline](#6-cd-pipeline)
7. [Fastlane Setup](#7-fastlane-setup)
8. [GitHub Actions Workflows](#8-github-actions-workflows)
9. [Secrets Management](#9-secrets-management)
10. [Failure Handling & Rollback](#10-failure-handling--rollback)
11. [Versioning Strategy](#11-versioning-strategy)
12. [Notifications](#12-notifications)
13. [Security Best Practices](#13-security-best-practices)
14. [Cost Optimization](#14-cost-optimization)
15. [Common Mistakes](#15-common-mistakes)
16. [Troubleshooting Guide](#16-troubleshooting-guide)

---

## 1. Overview

### 1.1 Architecture Diagram

```
Developer → Git Push → GitHub Actions
                            ↓
                    ┌───────┴────────┐
                    │   CI Pipeline   │
                    │  - Lint         │
                    │  - Test         │
                    │  - Build Check  │
                    └───────┬────────┘
                            ↓
                    ┌───────┴────────┐
                    │ CD Pipeline     │
                    │ (on tag/main)   │
                    └───────┬────────┘
                            ↓
                    ┌───────┴────────┐
                    │   Fastlane     │
                    │  - Sign        │
                    │  - Build       │
                    │  - Deploy      │
                    └───────┬────────┘
                            ↓
                    ┌───────┴────────┐
                    │  App Stores    │
                    │ - TestFlight   │
                    │ - Play Console │
                    └────────────────┘
```

### 1.2 Pipeline Goals

- ✅ **Zero manual deployment steps**
- ✅ **Automated testing on every PR**
- ✅ **Staging builds on develop branch**
- ✅ **Production builds on tags only**
- ✅ **Manual approval for production**
- ✅ **Rollback capability**
- ✅ **Build artifact retention (30 days)**

---

## 2. Repository Structure

### 2.1 Required Directory Structure

```
spendary/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                    # Continuous Integration
│   │   ├── cd-staging.yml            # Staging deployment
│   │   ├── cd-production.yml         # Production deployment
│   │   └── release.yml               # Release automation
│   └── CODEOWNERS                    # Code review requirements
├── android/
│   ├── app/
│   │   ├── build.gradle
│   │   └── release.keystore          # ⚠️ NOT IN GIT (use secrets)
│   ├── fastlane/
│   │   ├── Fastfile
│   │   ├── Appfile
│   │   └── README.md
│   └── gradle.properties             # ⚠️ Add to .gitignore
├── ios/
│   ├── fastlane/
│   │   ├── Fastfile
│   │   ├── Appfile
│   │   └── README.md
│   ├── Spendary.xcworkspace/
│   └── Podfile
├── scripts/
│   ├── setup-env.sh                  # Environment setup
│   ├── increment-version.sh          # Version bumping
│   ├── generate-changelog.sh         # Release notes
│   └── decrypt-secrets.sh            # Secrets decryption
├── .env.example                      # Example environment variables
├── .env.staging                      # ⚠️ NOT IN GIT
├── .env.production                   # ⚠️ NOT IN GIT
├── .gitignore
├── package.json
└── README.md
```

### 2.2 Critical .gitignore Additions

```gitignore
# Secrets - NEVER COMMIT THESE
*.keystore
*.p12
*.mobileprovision
*.cer
*.certSigningRequest
google-services.json
GoogleService-Info.plist
.env.staging
.env.production
android/gradle.properties
android/key.properties

# Fastlane
fastlane/report.xml
fastlane/Preview.html
fastlane/test_output
*.app.dSYM.zip
*.ipa

# Build artifacts
android/app/build/
ios/build/
*.apk
*.aab

# Sensitive configs
firebase-credentials.json
app-store-connect-key.json
```

---

## 3. Branching Strategy

### 3.1 Git Flow Model

```
main (production)
  ↑
  └── release/v1.x.x (release candidate)
        ↑
        └── develop (staging)
              ↑
              └── feature/xxx (feature branches)
              └── bugfix/xxx (bug fixes)
              └── hotfix/xxx (emergency fixes)
```

### 3.2 Branch Rules & Protection

#### Main Branch Protection Rules

```yaml
Branch: main
Required:
  ✅ Require pull request reviews (minimum 1)
  ✅ Require status checks to pass (CI must be green)
  ✅ Require branches to be up to date
  ✅ Include administrators
  ✅ Restrict who can push (only release managers)
  ✅ Require linear history
  ✅ Block force pushes
  ✅ Prevent deletion
```

#### Develop Branch Protection Rules

```yaml
Branch: develop
Required:
  ✅ Require pull request reviews (minimum 1)
  ✅ Require status checks to pass
  ✅ Require branches to be up to date
  ⬜ Include administrators (allow direct push for hotfixes)
```

### 3.3 Workflow Examples

#### Feature Development

```bash
# 1. Create feature branch from develop
git checkout develop
git pull origin develop
git checkout -b feature/swipe-to-archive

# 2. Make changes and commit
git add .
git commit -m "feat: add swipe to archive functionality"

# 3. Push and create PR to develop
git push origin feature/swipe-to-archive
# Create PR on GitHub: feature/swipe-to-archive → develop
```

#### Release Process

```bash
# 1. Create release branch from develop
git checkout develop
git pull origin develop
git checkout -b release/v1.1.0

# 2. Bump version numbers
npm run version:bump -- 1.1.0

# 3. Update changelog
npm run changelog:generate

# 4. Commit and push
git add .
git commit -m "chore: release v1.1.0"
git push origin release/v1.1.0

# 5. Create PR to main
# PR: release/v1.1.0 → main (requires manual approval)

# 6. After merge, tag main
git checkout main
git pull origin main
git tag -a v1.1.0 -m "Release v1.1.0"
git push origin v1.1.0
```

### 3.4 Play Console Closed Testing Compliance (New Accounts)

Google Play requires **closed testing** before production access is granted
for new developer accounts. Compliance requirements:
- Minimum `12` opted-in testers
- At least `14` consecutive days active

Operational guidance:
- Stabilize on a `release/2.0.0` branch
- Upload AAB to Closed testing track
- Track evidence: dates, tester count, build number
- Request production access after the 14-day period ends

#### Hotfix Process

```bash
# 1. Create hotfix from main
git checkout main
git pull origin main
git checkout -b hotfix/critical-crash

# 2. Fix the issue
# ... make changes ...

# 3. Bump patch version
npm run version:bump -- patch

# 4. Commit and create PRs
git add .
git commit -m "fix: critical crash on startup"
git push origin hotfix/critical-crash

# 5. Create PRs to both main AND develop
# PR 1: hotfix/critical-crash → main
# PR 2: hotfix/critical-crash → develop
```

---

## 4. Environment Setup

### 4.1 Environment Variables

#### .env.example (committed to git)

```bash
# App Configuration
APP_NAME=Spendary
APP_DISPLAY_NAME=Spendary
BUNDLE_ID_ANDROID=com.riddhi.spendary
BUNDLE_ID_IOS=com.riddhi.spendary

# Environment
ENVIRONMENT=development

# API (if you add backend later)
API_URL=https://api.example.com
API_TIMEOUT=30000

# Feature Flags
ENABLE_ANALYTICS=false
ENABLE_CRASHLYTICS=false

# App Store URLs
PLAY_STORE_URL=https://play.google.com/store/apps/details?id=com.riddhi.spendary
APP_STORE_URL=https://apps.apple.com/app/id123456789
```

#### .env.staging (NOT in git)

```bash
ENVIRONMENT=staging
API_URL=https://staging-api.example.com
BUNDLE_ID_ANDROID=com.riddhi.spendary.staging
BUNDLE_ID_IOS=com.riddhi.spendary.staging
ENABLE_ANALYTICS=true
ENABLE_CRASHLYTICS=true
```

#### .env.production (NOT in git)

```bash
ENVIRONMENT=production
API_URL=https://api.example.com
BUNDLE_ID_ANDROID=com.riddhi.spendary
BUNDLE_ID_IOS=com.riddhi.spendary
ENABLE_ANALYTICS=true
ENABLE_CRASHLYTICS=true
```

### 4.2 GitHub Secrets Configuration

Navigate to: **Settings → Secrets and variables → Actions**

#### Required Secrets

```yaml
# Android Secrets
ANDROID_KEYSTORE_BASE64:        # Base64 encoded keystore file
ANDROID_KEYSTORE_PASSWORD:      # Keystore password
ANDROID_KEY_ALIAS:              # Key alias (spendary-key)
ANDROID_KEY_PASSWORD:           # Key password
GOOGLE_PLAY_SERVICE_ACCOUNT:   # Service account JSON (base64)

# iOS Secrets
IOS_CERTIFICATE_BASE64:         # Distribution certificate (base64)
IOS_CERTIFICATE_PASSWORD:       # Certificate password
IOS_PROVISION_PROFILE_BASE64:   # Provisioning profile (base64)
APP_STORE_CONNECT_KEY_ID:       # App Store Connect API Key ID
APP_STORE_CONNECT_ISSUER_ID:    # Issuer ID
APP_STORE_CONNECT_KEY_BASE64:   # API Key content (base64)
MATCH_PASSWORD:                 # Fastlane match password

# Common Secrets
SLACK_WEBHOOK_URL:              # Slack notifications
NPM_TOKEN:                      # NPM registry token (if private packages)
```

#### How to Generate Secrets

**Android Keystore (Base64):**
```bash
# Encode keystore to base64
base64 -i android/app/release.keystore | pbcopy
# Paste into GitHub Secret: ANDROID_KEYSTORE_BASE64
```

**Google Play Service Account:**
```bash
# 1. Create service account in Google Cloud Console
# 2. Grant "Service Account User" role
# 3. Download JSON key
# 4. Encode to base64
base64 -i service-account.json | pbcopy
# Paste into GitHub Secret: GOOGLE_PLAY_SERVICE_ACCOUNT
```

**iOS Certificate:**
```bash
# Export certificate from Keychain as .p12
# Encode to base64
base64 -i distribution-certificate.p12 | pbcopy
# Paste into GitHub Secret: IOS_CERTIFICATE_BASE64
```

---

## 5. CI Pipeline

### 5.1 CI Goals

- ✅ Run on every PR and push to develop
- ✅ Install dependencies with caching
- ✅ Lint code (ESLint, TypeScript)
- ✅ Run unit tests
- ✅ Build validation (no signing)
- ✅ Fail fast (stop on first error)
- ✅ Report results in PR

### 5.2 CI Workflow (.github/workflows/ci.yml)

```yaml
name: CI - Continuous Integration

on:
  pull_request:
    branches:
      - develop
      - main
  push:
    branches:
      - develop

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  # Job 1: Code Quality Checks
  lint-and-typecheck:
    name: 🔍 Lint & Type Check
    runs-on: ubuntu-latest
    timeout-minutes: 10

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: 📚 Install dependencies
        run: npm ci

      - name: 🔍 Run ESLint
        run: npm run lint

      - name: 🔍 Run TypeScript check
        run: npx tsc --noEmit

  # Job 2: Unit Tests
  test:
    name: 🧪 Unit Tests
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: 📚 Install dependencies
        run: npm ci

      - name: 🧪 Run tests with coverage
        run: npm test -- --coverage --maxWorkers=2

      - name: 📊 Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
          flags: unittests
          name: codecov-spendary

  # Job 3: Android Build Validation
  android-build-check:
    name: 🤖 Android Build Check
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: ☕ Setup Java
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: 📚 Install dependencies
        run: npm ci

      - name: 🔧 Setup Gradle
        uses: gradle/gradle-build-action@v2

      - name: 🏗️ Build debug APK
        working-directory: android
        run: ./gradlew assembleDebug --no-daemon --stacktrace

      - name: 📦 Upload debug APK artifact
        uses: actions/upload-artifact@v3
        with:
          name: debug-apk
          path: android/app/build/outputs/apk/debug/*.apk
          retention-days: 7

  # Job 4: iOS Build Validation (macOS only)
  ios-build-check:
    name: 🍎 iOS Build Check
    runs-on: macos-14  # Apple Silicon (faster)
    timeout-minutes: 40

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: 💎 Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: ios

      - name: 📚 Install dependencies
        run: npm ci

      - name: 📦 Install CocoaPods
        working-directory: ios
        run: bundle exec pod install

      - name: 🏗️ Build iOS (no signing)
        working-directory: ios
        run: |
          xcodebuild -workspace Spendary.xcworkspace \
            -scheme Spendary \
            -configuration Debug \
            -sdk iphonesimulator \
            -destination 'platform=iOS Simulator,name=iPhone 15,OS=17.0' \
            -quiet \
            clean build \
            CODE_SIGNING_ALLOWED=NO

  # Job 5: PR Size Check
  pr-size-check:
    name: 📏 PR Size Check
    runs-on: ubuntu-latest
    if: github.event_name == 'pull_request'

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📏 Check PR size
        uses: actions/github-script@v7
        with:
          script: |
            const { data: files } = await github.rest.pulls.listFiles({
              owner: context.repo.owner,
              repo: context.repo.repo,
              pull_number: context.issue.number,
            });
            
            const additions = files.reduce((sum, file) => sum + file.additions, 0);
            const deletions = files.reduce((sum, file) => sum + file.deletions, 0);
            const changedFiles = files.length;
            
            console.log(`Changed files: ${changedFiles}`);
            console.log(`Additions: ${additions}`);
            console.log(`Deletions: ${deletions}`);
            
            if (changedFiles > 50 || additions > 1000) {
              core.warning('⚠️ Large PR detected. Consider breaking it down.');
            }
```

### 5.3 Package.json Scripts for CI

Add these to your `package.json`:

```json
{
  "scripts": {
    "lint": "eslint . --ext .js,.jsx,.ts,.tsx --max-warnings 0",
    "lint:fix": "eslint . --ext .js,.jsx,.ts,.tsx --fix",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "version:bump": "node scripts/increment-version.js",
    "changelog:generate": "node scripts/generate-changelog.js"
  }
}
```

---

## 6. CD Pipeline

### 6.1 CD Architecture

```
Trigger Event (Tag/Branch)
    ↓
Environment Detection
    ↓
Build Matrix (Android + iOS)
    ↓
    ├── Android
    │   ├── Decode secrets
    │   ├── Setup signing
    │   ├── Build AAB/APK
    │   ├── Run Fastlane
    │   └── Deploy to Play Console
    │
    └── iOS
        ├── Decode secrets
        ├── Setup certificates
        ├── Build IPA
        ├── Run Fastlane
        └── Deploy to TestFlight/App Store
```

### 6.2 Staging Deployment (.github/workflows/cd-staging.yml)

```yaml
name: CD - Staging Deployment

on:
  push:
    branches:
      - develop

concurrency:
  group: cd-staging
  cancel-in-progress: false  # Don't cancel staging builds

jobs:
  deploy-android-staging:
    name: 🤖 Deploy Android to Internal Testing
    runs-on: ubuntu-latest
    timeout-minutes: 45

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: ☕ Setup Java
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: 💎 Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: android

      - name: 📚 Install dependencies
        run: npm ci

      - name: 🔐 Decode Android Keystore
        run: |
          echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 -d > android/app/release.keystore

      - name: 🔐 Create key.properties
        run: |
          cat > android/key.properties << EOF
          storeFile=release.keystore
          storePassword=${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          keyAlias=${{ secrets.ANDROID_KEY_ALIAS }}
          keyPassword=${{ secrets.ANDROID_KEY_PASSWORD }}
          EOF

      - name: 🔐 Decode Google Play Service Account
        run: |
          echo "${{ secrets.GOOGLE_PLAY_SERVICE_ACCOUNT }}" | base64 -d > android/fastlane/google-play-service-account.json

      - name: 🚀 Deploy to Play Console (Internal)
        working-directory: android
        run: bundle exec fastlane beta
        env:
          SUPPLY_JSON_KEY: fastlane/google-play-service-account.json

      - name: 📦 Upload AAB artifact
        uses: actions/upload-artifact@v3
        with:
          name: staging-aab
          path: android/app/build/outputs/bundle/release/*.aab
          retention-days: 30

      - name: 🧹 Cleanup secrets
        if: always()
        run: |
          rm -f android/app/release.keystore
          rm -f android/key.properties
          rm -f android/fastlane/google-play-service-account.json

  deploy-ios-staging:
    name: 🍎 Deploy iOS to TestFlight
    runs-on: macos-14
    timeout-minutes: 60

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: 💎 Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: ios

      - name: 📚 Install dependencies
        run: npm ci

      - name: 📦 Install CocoaPods
        working-directory: ios
        run: bundle exec pod install

      - name: 🔐 Setup App Store Connect API Key
        run: |
          mkdir -p ~/.appstoreconnect/private_keys
          echo "${{ secrets.APP_STORE_CONNECT_KEY_BASE64 }}" | base64 -d > ~/.appstoreconnect/private_keys/AuthKey_${{ secrets.APP_STORE_CONNECT_KEY_ID }}.p8

      - name: 🔐 Import Distribution Certificate
        run: |
          # Create keychain
          security create-keychain -p "" build.keychain
          security default-keychain -s build.keychain
          security unlock-keychain -p "" build.keychain
          security set-keychain-settings -t 3600 -u build.keychain

          # Import certificate
          echo "${{ secrets.IOS_CERTIFICATE_BASE64 }}" | base64 -d > certificate.p12
          security import certificate.p12 -k build.keychain -P "${{ secrets.IOS_CERTIFICATE_PASSWORD }}" -T /usr/bin/codesign
          security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "" build.keychain

          # Install provisioning profile
          mkdir -p ~/Library/MobileDevice/Provisioning\ Profiles
          echo "${{ secrets.IOS_PROVISION_PROFILE_BASE64 }}" | base64 -d > ~/Library/MobileDevice/Provisioning\ Profiles/profile.mobileprovision

      - name: 🚀 Deploy to TestFlight
        working-directory: ios
        run: bundle exec fastlane beta
        env:
          APP_STORE_CONNECT_KEY_ID: ${{ secrets.APP_STORE_CONNECT_KEY_ID }}
          APP_STORE_CONNECT_ISSUER_ID: ${{ secrets.APP_STORE_CONNECT_ISSUER_ID }}

      - name: 🧹 Cleanup secrets
        if: always()
        run: |
          security delete-keychain build.keychain || true
          rm -f certificate.p12
          rm -rf ~/Library/MobileDevice/Provisioning\ Profiles/profile.mobileprovision
          rm -rf ~/.appstoreconnect

  notify-staging-success:
    name: 📢 Notify Staging Deployment
    needs: [deploy-android-staging, deploy-ios-staging]
    runs-on: ubuntu-latest
    if: success()

    steps:
      - name: 📢 Send Slack notification
        uses: slackapi/slack-github-action@v1
        with:
          webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
          payload: |
            {
              "text": "✅ Staging deployment successful!",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*Spendary Staging Deployed* ✅\n\n*Android:* Internal Testing\n*iOS:* TestFlight\n*Branch:* develop\n*Commit:* ${{ github.sha }}"
                  }
                }
              ]
            }
```

### 6.3 Production Deployment (.github/workflows/cd-production.yml)

```yaml
name: CD - Production Deployment

on:
  push:
    tags:
      - 'v*.*.*'  # Triggered by tags like v1.0.0

jobs:
  # Job 1: Manual Approval Gate
  require-approval:
    name: 🔐 Require Manual Approval
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://play.google.com/store/apps/details?id=com.riddhi.spendary

    steps:
      - name: ✅ Approval Required
        run: echo "Production deployment approved for ${{ github.ref_name }}"

  # Job 2: Deploy Android to Production
  deploy-android-production:
    name: 🤖 Deploy Android to Production
    needs: require-approval
    runs-on: ubuntu-latest
    timeout-minutes: 45

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: ☕ Setup Java
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: 💎 Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: android

      - name: 📚 Install dependencies
        run: npm ci

      - name: 🔐 Decode Android Keystore
        run: |
          echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 -d > android/app/release.keystore

      - name: 🔐 Create key.properties
        run: |
          cat > android/key.properties << EOF
          storeFile=release.keystore
          storePassword=${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          keyAlias=${{ secrets.ANDROID_KEY_ALIAS }}
          keyPassword=${{ secrets.ANDROID_KEY_PASSWORD }}
          EOF

      - name: 🔐 Decode Google Play Service Account
        run: |
          echo "${{ secrets.GOOGLE_PLAY_SERVICE_ACCOUNT }}" | base64 -d > android/fastlane/google-play-service-account.json

      - name: 🚀 Deploy to Play Store (Production)
        working-directory: android
        run: bundle exec fastlane production
        env:
          SUPPLY_JSON_KEY: fastlane/google-play-service-account.json

      - name: 📦 Upload production AAB artifact
        uses: actions/upload-artifact@v3
        with:
          name: production-aab-${{ github.ref_name }}
          path: android/app/build/outputs/bundle/release/*.aab
          retention-days: 90  # Keep production builds longer

      - name: 🧹 Cleanup secrets
        if: always()
        run: |
          rm -f android/app/release.keystore
          rm -f android/key.properties
          rm -f android/fastlane/google-play-service-account.json

  # Job 3: Deploy iOS to Production
  deploy-ios-production:
    name: 🍎 Deploy iOS to App Store
    needs: require-approval
    runs-on: macos-14
    timeout-minutes: 60

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: 💎 Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
          working-directory: ios

      - name: 📚 Install dependencies
        run: npm ci

      - name: 📦 Install CocoaPods
        working-directory: ios
        run: bundle exec pod install

      - name: 🔐 Setup App Store Connect API Key
        run: |
          mkdir -p ~/.appstoreconnect/private_keys
          echo "${{ secrets.APP_STORE_CONNECT_KEY_BASE64 }}" | base64 -d > ~/.appstoreconnect/private_keys/AuthKey_${{ secrets.APP_STORE_CONNECT_KEY_ID }}.p8

      - name: 🔐 Import Distribution Certificate
        run: |
          security create-keychain -p "" build.keychain
          security default-keychain -s build.keychain
          security unlock-keychain -p "" build.keychain
          security set-keychain-settings -t 3600 -u build.keychain
          
          echo "${{ secrets.IOS_CERTIFICATE_BASE64 }}" | base64 -d > certificate.p12
          security import certificate.p12 -k build.keychain -P "${{ secrets.IOS_CERTIFICATE_PASSWORD }}" -T /usr/bin/codesign
          security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "" build.keychain
          
          mkdir -p ~/Library/MobileDevice/Provisioning\ Profiles
          echo "${{ secrets.IOS_PROVISION_PROFILE_BASE64 }}" | base64 -d > ~/Library/MobileDevice/Provisioning\ Profiles/profile.mobileprovision

      - name: 🚀 Deploy to App Store
        working-directory: ios
        run: bundle exec fastlane production
        env:
          APP_STORE_CONNECT_KEY_ID: ${{ secrets.APP_STORE_CONNECT_KEY_ID }}
          APP_STORE_CONNECT_ISSUER_ID: ${{ secrets.APP_STORE_CONNECT_ISSUER_ID }}

      - name: 🧹 Cleanup secrets
        if: always()
        run: |
          security delete-keychain build.keychain || true
          rm -f certificate.p12
          rm -rf ~/Library/MobileDevice/Provisioning\ Profiles/profile.mobileprovision
          rm -rf ~/.appstoreconnect

  # Job 4: Create GitHub Release
  create-github-release:
    name: 📝 Create GitHub Release
    needs: [deploy-android-production, deploy-ios-production]
    runs-on: ubuntu-latest

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Get full history for changelog

      - name: 📝 Generate changelog
        id: changelog
        run: |
          CHANGELOG=$(git log $(git describe --tags --abbrev=0 HEAD^)..HEAD --pretty=format:"- %s (%h)" --no-merges)
          echo "changelog<<EOF" >> $GITHUB_OUTPUT
          echo "$CHANGELOG" >> $GITHUB_OUTPUT
          echo "EOF" >> $GITHUB_OUTPUT

      - name: 📦 Download Android artifact
        uses: actions/download-artifact@v3
        with:
          name: production-aab-${{ github.ref_name }}
          path: ./artifacts/android

      - name: 📝 Create GitHub Release
        uses: softprops/action-gh-release@v1
        with:
          name: Release ${{ github.ref_name }}
          body: |
            ## What's Changed
            
            ${{ steps.changelog.outputs.changelog }}
            
            ## Deployment Status
            
            - ✅ Android: Published to Google Play Store
            - ✅ iOS: Published to App Store
            
            ## Installation
            
            - **Android**: [Play Store](https://play.google.com/store/apps/details?id=com.riddhi.spendary)
            - **iOS**: [App Store](https://apps.apple.com/app/idXXXXXXXX)
          files: |
            ./artifacts/android/*.aab
          draft: false
          prerelease: false

  # Job 5: Notify Success
  notify-production-success:
    name: 📢 Notify Production Deployment
    needs: [create-github-release]
    runs-on: ubuntu-latest
    if: success()

    steps:
      - name: 📢 Send Slack notification
        uses: slackapi/slack-github-action@v1
        with:
          webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
          payload: |
            {
              "text": "🎉 PRODUCTION DEPLOYMENT SUCCESSFUL!",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*Spendary Production Deployed* 🎉\n\n*Version:* ${{ github.ref_name }}\n*Android:* Play Store\n*iOS:* App Store\n*Release Notes:* https://github.com/${{ github.repository }}/releases/tag/${{ github.ref_name }}"
                  }
                }
              ]
            }

  # Job 6: Notify Failure
  notify-production-failure:
    name: 📢 Notify Production Failure
    needs: [deploy-android-production, deploy-ios-production]
    runs-on: ubuntu-latest
    if: failure()

    steps:
      - name: 📢 Send Slack alert
        uses: slackapi/slack-github-action@v1
        with:
          webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
          payload: |
            {
              "text": "🚨 PRODUCTION DEPLOYMENT FAILED!",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*Production Deployment Failed* 🚨\n\n*Version:* ${{ github.ref_name }}\n*Check Logs:* https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }}\n\n<!channel> Immediate action required!"
                  }
                }
              ]
            }
```

---

## 7. Fastlane Setup

### 7.1 Installing Fastlane

```bash
# Install fastlane globally
sudo gem install fastlane

# Or using Homebrew (macOS)
brew install fastlane

# Or using Bundler (recommended)
bundle init
echo 'gem "fastlane"' >> Gemfile
bundle install
```

### 7.2 Android Fastlane Configuration

#### android/Gemfile

```ruby
source 'https://rubygems.org'

gem 'fastlane', '~> 2.219.0'
gem 'cocoapods', '~> 1.14.0'

plugins_path = File.join(File.dirname(__FILE__), 'fastlane', 'Pluginfile')
eval_gemfile(plugins_path) if File.exist?(plugins_path)
```

#### android/fastlane/Appfile

```ruby
json_key_file("google-play-service-account.json") # Path to service account JSON
package_name("com.riddhi.spendary") # e.g. com.riddhi.spendary
```

#### android/fastlane/Fastfile

```ruby
# This file contains the fastlane.tools configuration
default_platform(:android)

platform :android do
  # Before all lanes
  before_all do
    ensure_git_status_clean unless ENV['CI']
  end

  # Lane: Build debug APK
  desc "Build debug APK"
  lane :debug do
    gradle(
      task: "clean assembleDebug",
      project_dir: "."
    )
  end

  # Lane: Build release AAB (no deploy)
  desc "Build release AAB"
  lane :build_release do
    gradle(
      task: "clean bundleRelease",
      project_dir: ".",
      print_command: false,
      properties: {
        "android.injected.signing.store.file" => "release.keystore",
        "android.injected.signing.store.password" => ENV['ANDROID_KEYSTORE_PASSWORD'],
        "android.injected.signing.key.alias" => ENV['ANDROID_KEY_ALIAS'],
        "android.injected.signing.key.password" => ENV['ANDROID_KEY_PASSWORD']
      }
    )
  end

  # Lane: Beta deployment (Internal Testing)
  desc "Deploy to Google Play Internal Testing"
  lane :beta do
    # Increment version code
    increment_version_code(
      gradle_file_path: "app/build.gradle"
    )

    # Build AAB
    gradle(
      task: "clean bundleRelease",
      project_dir: ".",
      print_command: false
    )

    # Upload to Play Console (Internal Testing)
    upload_to_play_store(
      track: 'internal',
      aab: 'app/build/outputs/bundle/release/app-release.aab',
      json_key: ENV['SUPPLY_JSON_KEY'],
      skip_upload_metadata: true,
      skip_upload_images: true,
      skip_upload_screenshots: true
    )

    # Send notification
    slack(
      message: "✅ Android beta deployed to Internal Testing!",
      success: true
    ) if ENV['SLACK_WEBHOOK_URL']
  end

  # Lane: Production deployment
  desc "Deploy to Google Play Production"
  lane :production do
    # Ensure we're on main branch
    ensure_git_branch(branch: 'main') unless ENV['CI']

    # Build AAB
    gradle(
      task: "clean bundleRelease",
      project_dir: ".",
      print_command: false
    )

    # Upload to Play Console (Production - staged rollout)
    upload_to_play_store(
      track: 'production',
      rollout: '0.1',  # 10% rollout initially
      aab: 'app/build/outputs/bundle/release/app-release.aab',
      json_key: ENV['SUPPLY_JSON_KEY'],
      skip_upload_metadata: false,
      skip_upload_images: false,
      skip_upload_screenshots: false
    )

    # Tag the release
    add_git_tag(
      tag: "android-#{lane_context[SharedValues::VERSION_NAME]}"
    ) unless ENV['CI']

    # Send notification
    slack(
      message: "🎉 Android production deployed with 10% rollout!",
      success: true
    ) if ENV['SLACK_WEBHOOK_URL']
  end

  # Lane: Promote to full rollout
  desc "Promote staged rollout to 100%"
  lane :promote do
    upload_to_play_store(
      track: 'production',
      rollout: '1.0',  # 100% rollout
      skip_upload_aab: true,
      skip_upload_metadata: true,
      skip_upload_images: true,
      skip_upload_screenshots: true
    )

    slack(
      message: "🚀 Android promoted to 100% rollout!",
      success: true
    ) if ENV['SLACK_WEBHOOK_URL']
  end

  # Error handling
  error do |lane, exception|
    slack(
      message: "❌ Android build failed: #{exception.message}",
      success: false
    ) if ENV['SLACK_WEBHOOK_URL']
  end
end
```

### 7.3 iOS Fastlane Configuration

#### ios/Gemfile

```ruby
source 'https://rubygems.org'

gem 'fastlane', '~> 2.219.0'
gem 'cocoapods', '~> 1.14.0'

plugins_path = File.join(File.dirname(__FILE__), 'fastlane', 'Pluginfile')
eval_gemfile(plugins_path) if File.exist?(plugins_path)
```

#### ios/fastlane/Appfile

```ruby
app_identifier("com.riddhi.spendary") # Bundle identifier
apple_id("your-apple-id@email.com") # Your Apple ID email

# App Store Connect API (recommended over Apple ID)
app_store_connect_api_key(
  key_id: ENV['APP_STORE_CONNECT_KEY_ID'],
  issuer_id: ENV['APP_STORE_CONNECT_ISSUER_ID'],
  key_filepath: "~/.appstoreconnect/private_keys/AuthKey_#{ENV['APP_STORE_CONNECT_KEY_ID']}.p8"
)
```

#### ios/fastlane/Fastfile

```ruby
# This file contains the fastlane.tools configuration
default_platform(:ios)

platform :ios do
  # Before all lanes
  before_all do
    ensure_git_status_clean unless ENV['CI']
    setup_circle_ci if ENV['CI']
  end

  # Lane: Install dependencies
  desc "Install CocoaPods dependencies"
  lane :install_deps do
    cocoapods(
      clean_install: true,
      podfile: "./Podfile"
    )
  end

  # Lane: Run tests
  desc "Run unit tests"
  lane :test do
    run_tests(
      workspace: "Spendary.xcworkspace",
      scheme: "Spendary",
      devices: ["iPhone 15"],
      clean: true
    )
  end

  # Lane: Beta deployment (TestFlight)
  desc "Deploy to TestFlight"
  lane :beta do
    # Install dependencies
    install_deps

    # Increment build number
    increment_build_number(
      xcodeproj: "Spendary.xcodeproj"
    )

    # Match certificates (development)
    match(
      type: "appstore",
      readonly: is_ci,
      app_identifier: "com.riddhi.spendary"
    )

    # Build the app
    build_app(
      workspace: "Spendary.xcworkspace",
      scheme: "Spendary",
      configuration: "Release",
      export_method: "app-store",
      export_options: {
        provisioningProfiles: {
          "com.riddhi.spendary" => "match AppStore com.riddhi.spendary"
        }
      }
    )

    # Upload to TestFlight
    upload_to_testflight(
      skip_waiting_for_build_processing: true,
      skip_submission: true,
      distribute_external: false,
      notify_external_testers: false
    )

    # Send notification
    slack(
      message: "✅ iOS beta uploaded to TestFlight!",
      success: true
    ) if ENV['SLACK_WEBHOOK_URL']
  end

  # Lane: Production deployment
  desc "Deploy to App Store"
  lane :production do
    # Ensure we're on main branch
    ensure_git_branch(branch: 'main') unless ENV['CI']

    # Install dependencies
    install_deps

    # Match certificates
    match(
      type: "appstore",
      readonly: is_ci,
      app_identifier: "com.riddhi.spendary"
    )

    # Build the app
    build_app(
      workspace: "Spendary.xcworkspace",
      scheme: "Spendary",
      configuration: "Release",
      export_method: "app-store",
      export_options: {
        provisioningProfiles: {
          "com.riddhi.spendary" => "match AppStore com.riddhi.spendary"
        }
      }
    )

    # Upload to App Store
    upload_to_app_store(
      submit_for_review: false,  # Manual submission
      automatic_release: false,  # Manual release
      force: true,
      skip_metadata: false,
      skip_screenshots: false,
      precheck_include_in_app_purchases: false
    )

    # Tag the release
    add_git_tag(
      tag: "ios-#{get_version_number(xcodeproj: 'Spendary.xcodeproj')}"
    ) unless ENV['CI']

    # Send notification
    slack(
      message: "🎉 iOS production uploaded to App Store!",
      success: true
    ) if ENV['SLACK_WEBHOOK_URL']
  end

  # Lane: Submit for review
  desc "Submit app for review"
  lane :submit_review do
    deliver(
      submit_for_review: true,
      automatic_release: true,
      submission_information: {
        add_id_info_uses_idfa: false
      }
    )
  end

  # Error handling
  error do |lane, exception|
    slack(
      message: "❌ iOS build failed: #{exception.message}",
      success: false
    ) if ENV['SLACK_WEBHOOK_URL']
  end
end
```

---

## 8. GitHub Actions Workflows

### 8.1 Complete Workflow Structure

```
.github/
└── workflows/
    ├── ci.yml                  # Continuous Integration (all PRs)
    ├── cd-staging.yml          # Staging deployment (develop branch)
    ├── cd-production.yml       # Production deployment (tags)
    ├── release.yml             # Release automation
    ├── dependency-update.yml   # Automated dependency updates
    └── security-scan.yml       # Security scanning
```

### 8.2 Release Automation (.github/workflows/release.yml)

```yaml
name: Release Automation

on:
  workflow_dispatch:
    inputs:
      version:
        description: 'Version to release (e.g., 1.2.0)'
        required: true
        type: string
      release_type:
        description: 'Release type'
        required: true
        type: choice
        options:
          - patch
          - minor
          - major

jobs:
  create-release:
    name: 📦 Create Release
    runs-on: ubuntu-latest

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: 🔧 Configure Git
        run: |
          git config user.name "GitHub Actions Bot"
          git config user.email "actions@github.com"

      - name: 🔢 Bump version
        run: |
          npm version ${{ inputs.version }} --no-git-tag-version
          
          # Update Android version
          cd android
          sed -i '' 's/versionName \".*\"/versionName \"${{ inputs.version }}\"/' app/build.gradle
          
          # Update iOS version
          cd ../ios
          xcrun agvtool new-marketing-version ${{ inputs.version }}

      - name: 📝 Generate changelog
        id: changelog
        run: |
          PREV_TAG=$(git describe --tags --abbrev=0)
          CHANGELOG=$(git log ${PREV_TAG}..HEAD --pretty=format:"- %s" --no-merges)
          echo "changelog<<EOF" >> $GITHUB_OUTPUT
          echo "$CHANGELOG" >> $GITHUB_OUTPUT
          echo "EOF" >> $GITHUB_OUTPUT

      - name: 💾 Commit changes
        run: |
          git add package.json package-lock.json android ios
          git commit -m "chore: release v${{ inputs.version }}"
          git push origin develop

      - name: 🏷️ Create and push tag
        run: |
          git tag -a "v${{ inputs.version }}" -m "Release v${{ inputs.version }}"
          git push origin "v${{ inputs.version }}"

      - name: 📝 Create GitHub Release
        uses: softprops/action-gh-release@v1
        with:
          tag_name: v${{ inputs.version }}
          name: Release v${{ inputs.version }}
          body: ${{ steps.changelog.outputs.changelog }}
          draft: false
          prerelease: false
```

### 8.3 Security Scanning (.github/workflows/security-scan.yml)

```yaml
name: Security Scan

on:
  schedule:
    - cron: '0 0 * * 1'  # Weekly on Monday
  push:
    branches:
      - main
      - develop

jobs:
  npm-audit:
    name: 🔒 NPM Audit
    runs-on: ubuntu-latest

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4

      - name: 📦 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: 🔍 Run npm audit
        run: npm audit --audit-level=high

  secret-scan:
    name: 🔐 Secret Scanning
    runs-on: ubuntu-latest

    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: 🔍 Run Gitleaks
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## 9. Secrets Management

### 9.1 Required Secrets Checklist

```yaml
# ✅ = Required, 🟡 = Optional

Android:
  ✅ ANDROID_KEYSTORE_BASE64          # Base64 encoded keystore
  ✅ ANDROID_KEYSTORE_PASSWORD        # Keystore password
  ✅ ANDROID_KEY_ALIAS                # Key alias
  ✅ ANDROID_KEY_PASSWORD             # Key password
  ✅ GOOGLE_PLAY_SERVICE_ACCOUNT      # Service account JSON (base64)

iOS:
  ✅ IOS_CERTIFICATE_BASE64           # Distribution certificate
  ✅ IOS_CERTIFICATE_PASSWORD         # Certificate password
  ✅ IOS_PROVISION_PROFILE_BASE64     # Provisioning profile
  ✅ APP_STORE_CONNECT_KEY_ID         # API Key ID
  ✅ APP_STORE_CONNECT_ISSUER_ID      # Issuer ID
  ✅ APP_STORE_CONNECT_KEY_BASE64     # API Key content
  🟡 MATCH_PASSWORD                   # Fastlane match password
  🟡 MATCH_GIT_URL                    # Match certificates repo

Common:
  ✅ SLACK_WEBHOOK_URL                # Slack notifications
  🟡 NPM_TOKEN                        # Private npm registry
  🟡 SENTRY_AUTH_TOKEN                # Error tracking
  🟡 FIREBASE_TOKEN                   # Firebase deployment
```

### 9.2 Generating Android Secrets

#### Step 1: Create/Export Keystore

```bash
# Generate new keystore
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore release.keystore \
  -alias spendary-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass YOUR_STRONG_PASSWORD \
  -keypass YOUR_STRONG_PASSWORD

# Encode to base64
base64 -i release.keystore | pbcopy
# Add to GitHub Secret: ANDROID_KEYSTORE_BASE64
```

#### Step 2: Create Google Play Service Account

```bash
# 1. Go to Google Cloud Console
# 2. Create new service account
# 3. Grant roles:
#    - Service Account User
# 4. Create JSON key
# 5. Download and encode

base64 -i service-account-key.json | pbcopy
# Add to GitHub Secret: GOOGLE_PLAY_SERVICE_ACCOUNT
```

### 9.3 Generating iOS Secrets

#### Step 1: Export Distribution Certificate

```bash
# 1. Open Keychain Access
# 2. Find "Apple Distribution: Your Name"
# 3. Right-click → Export
# 4. Save as .p12 with password

base64 -i distribution-cert.p12 | pbcopy
# Add to GitHub Secret: IOS_CERTIFICATE_BASE64
```

#### Step 2: Create App Store Connect API Key

```bash
# 1. Go to App Store Connect
# 2. Users and Access → Keys
# 3. Generate new API Key
# 4. Download .p8 file
# 5. Note Key ID and Issuer ID

base64 -i AuthKey_XXXXXXXXXX.p8 | pbcopy
# Add to GitHub Secret: APP_STORE_CONNECT_KEY_BASE64
# Add Key ID to: APP_STORE_CONNECT_KEY_ID
# Add Issuer ID to: APP_STORE_CONNECT_ISSUER_ID
```

### 9.4 Secret Rotation Strategy

```yaml
Rotation Schedule:
  - Android Keystore: NEVER (breaks app updates)
  - Google Play Service Account: Every 90 days
  - iOS Certificate: Before expiration (annually)
  - App Store Connect API Key: Every 180 days
  - Slack Webhooks: On team changes

Rotation Process:
  1. Generate new secret
  2. Update GitHub Secrets
  3. Test on staging first
  4. Deploy to production
  5. Revoke old secret
  6. Document in team wiki
```

### 9.5 Secret Storage Best Practices

```bash
# ❌ NEVER DO THIS
git add android/app/release.keystore
git commit -m "Add keystore"

# ✅ DO THIS INSTEAD
echo "*.keystore" >> .gitignore
echo "*.p12" >> .gitignore
echo ".env.*" >> .gitignore
echo "google-services.json" >> .gitignore
echo "GoogleService-Info.plist" >> .gitignore
```

---

## 10. Failure Handling & Rollback

### 10.1 Failure Scenarios

#### Scenario 1: Build Fails

```yaml
Problem: Gradle/Xcode build fails
Detection: CI/CD workflow fails at build step
Impact: No deployment occurs
Action:
  1. Check build logs in GitHub Actions
  2. Fix code issue
  3. Push fix to branch
  4. Re-run workflow

Prevention:
  - Run local builds before pushing
  - Keep dependencies updated
  - Test on clean environment
```

#### Scenario 2: Tests Fail

```yaml
Problem: Unit tests fail
Detection: CI workflow fails at test step
Impact: Build is blocked
Action:
  1. Review test output
  2. Fix failing tests
  3. Commit and push
  4. Wait for CI to pass

Prevention:
  - Run tests locally: npm test
  - Use pre-commit hooks
  - Maintain high test coverage
```

#### Scenario 3: Deployment Fails

```yaml
Problem: Upload to store fails
Detection: CD workflow fails at deploy step
Impact: App not published
Action:
  1. Check Fastlane logs
  2. Verify credentials are valid
  3. Check store console for issues
  4. Re-run workflow if transient failure

Prevention:
  - Test credentials before release
  - Monitor API quotas
  - Keep service accounts active
```

#### Scenario 4: App Crashes After Release

```yaml
Problem: Critical bug in production
Detection: Crash reports, user feedback
Impact: Poor user experience
Action: EMERGENCY ROLLBACK (see below)

Prevention:
  - Thorough testing before release
  - Staged rollout (10% → 50% → 100%)
  - Monitor crash reports
  - Beta testing program
```

### 10.2 Rollback Procedures

#### Android Rollback

```bash
# Option 1: Google Play Console (Manual)
1. Go to Google Play Console
2. Navigate to Production → Releases
3. Click "Manage" on problematic release
4. Click "Halt rollout" or "Replace with previous version"
5. Previous version is automatically restored

# Option 2: Fastlane (Automated)
# Add this lane to android/fastlane/Fastfile
lane :rollback do |options|
  version_code = options[:version_code]
  
  supply(
    track: 'production',
    version_code: version_code,
    rollout: '1.0'
  )
  
  slack(
    message: "🔄 Rolled back to version code #{version_code}",
    success: true
  )
end

# Usage:
bundle exec fastlane rollback version_code:42
```

#### iOS Rollback

```bash
# Option 1: App Store Connect (Manual)
1. Go to App Store Connect
2. My Apps → Spendary
3. App Store → App Information
4. Remove current version from sale
5. Re-submit previous version

# Option 2: TestFlight Downgrade
1. Users on TestFlight can install previous build
2. Remove problematic build from TestFlight
3. Promote stable build

# Note: App Store rollback requires Apple review (2-3 days)
# Plan accordingly!
```

### 10.3 Emergency Hotfix Process

```bash
# 1. Create hotfix branch from main
git checkout main
git pull origin main
git checkout -b hotfix/critical-fix

# 2. Make the fix
# ... fix code ...

# 3. Bump patch version
npm version patch

# 4. Run local tests
npm test

# 5. Commit and push
git add .
git commit -m "fix: critical crash on startup"
git push origin hotfix/critical-fix

# 6. Create PR to main (expedited review)
# PR: hotfix/critical-fix → main

# 7. After merge, tag immediately
git checkout main
git pull origin main
git tag -a v1.0.1 -m "Hotfix: critical crash"
git push origin v1.0.1

# 8. CD pipeline deploys automatically

# 9. Merge hotfix to develop
git checkout develop
git merge main
git push origin develop
```

### 10.4 Staged Rollout Strategy

```yaml
# Recommended rollout plan for production

Day 1 (10% rollout):
  - Deploy to 10% of users
  - Monitor crash reports closely
  - Check user feedback
  - Wait 24-48 hours

Day 3 (50% rollout):
  - If no critical issues, increase to 50%
  - Continue monitoring
  - Wait 24-48 hours

Day 5 (100% rollout):
  - If stable, promote to 100%
  - Keep monitoring for a week

Rollback triggers:
  - Crash rate > 1%
  - Critical functionality broken
  - Negative rating trend
  - Security vulnerability discovered
```

---

## 11. Versioning Strategy

### 11.1 Semantic Versioning

```
Format: MAJOR.MINOR.PATCH

MAJOR: Breaking changes (e.g., 1.0.0 → 2.0.0)
MINOR: New features (e.g., 1.0.0 → 1.1.0)
PATCH: Bug fixes (e.g., 1.0.0 → 1.0.1)

Examples:
- 1.0.0: Initial release
- 1.1.0: Added dark mode
- 1.1.1: Fixed crash in settings
- 2.0.0: Complete redesign
```

### 11.2 Build Number Strategy

```yaml
Android (versionCode):
  Format: YYYYMMDDNN
  Example: 2026020601
  Breakdown:
    - 2026: Year
    - 02: Month
    - 06: Day
    - 01: Build number of the day
  
  Auto-increment in Fastlane:
    increment_version_code(
      gradle_file_path: "app/build.gradle"
    )

iOS (CFBundleVersion):
  Format: Build count
  Example: 1, 2, 3, 4...
  
  Auto-increment in Fastlane:
    increment_build_number(
      xcodeproj: "Spendary.xcodeproj"
    )
```

### 11.3 Version Bumping Script

Create `scripts/increment-version.js`:

```javascript
#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const versionType = process.argv[2] || 'patch';

// Update package.json
const packagePath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

const [major, minor, patch] = packageJson.version.split('.').map(Number);

let newVersion;
switch (versionType) {
  case 'major':
    newVersion = `${major + 1}.0.0`;
    break;
  case 'minor':
    newVersion = `${major}.${minor + 1}.0`;
    break;
  case 'patch':
    newVersion = `${major}.${minor}.${patch + 1}`;
    break;
  default:
    newVersion = versionType; // Custom version
}

packageJson.version = newVersion;
fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + '\n');

// Update Android
const androidGradlePath = path.join(__dirname, '..', 'android', 'app', 'build.gradle');
let androidGradle = fs.readFileSync(androidGradlePath, 'utf8');
androidGradle = androidGradle.replace(
  /versionName ".*"/,
  `versionName "${newVersion}"`
);
fs.writeFileSync(androidGradlePath, androidGradle);

// Update iOS
const iosProjectPath = path.join(__dirname, '..', 'ios', 'Spendary.xcodeproj', 'project.pbxproj');
let iosProject = fs.readFileSync(iosProjectPath, 'utf8');
iosProject = iosProject.replace(
  /MARKETING_VERSION = .+;/g,
  `MARKETING_VERSION = ${newVersion};`
);
fs.writeFileSync(iosProjectPath, iosProject);

console.log(`✅ Version bumped to ${newVersion}`);
console.log(`   - package.json: ${newVersion}`);
console.log(`   - Android: ${newVersion}`);
console.log(`   - iOS: ${newVersion}`);
```

Make it executable:

```bash
chmod +x scripts/increment-version.js
```

Usage:

```bash
# Bump patch version (1.0.0 → 1.0.1)
npm run version:bump patch

# Bump minor version (1.0.0 → 1.1.0)
npm run version:bump minor

# Bump major version (1.0.0 → 2.0.0)
npm run version:bump major

# Set specific version
npm run version:bump 1.5.0
```

---

## 12. Notifications

### 12.1 Slack Integration

#### Setting Up Slack Webhook

```bash
# 1. Create Slack Workspace (if needed)
# 2. Go to https://api.slack.com/apps
# 3. Create New App → From Scratch
# 4. Name: "Spendary CI/CD Bot"
# 5. Enable Incoming Webhooks
# 6. Add New Webhook to Workspace
# 7. Select channel (e.g., #deployments)
# 8. Copy Webhook URL
# 9. Add to GitHub Secrets: SLACK_WEBHOOK_URL
```

#### Slack Notification Templates

```yaml
# Success Notification
- name: 📢 Notify Success
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
    payload: |
      {
        "text": "✅ Build Successful",
        "blocks": [
          {
            "type": "header",
            "text": {
              "type": "plain_text",
              "text": "✅ Deployment Successful"
            }
          },
          {
            "type": "section",
            "fields": [
              {
                "type": "mrkdwn",
                "text": "*Environment:*\nProduction"
              },
              {
                "type": "mrkdwn",
                "text": "*Version:*\n${{ github.ref_name }}"
              },
              {
                "type": "mrkdwn",
                "text": "*Platform:*\nAndroid + iOS"
              },
              {
                "type": "mrkdwn",
                "text": "*Deployed By:*\n${{ github.actor }}"
              }
            ]
          },
          {
            "type": "actions",
            "elements": [
              {
                "type": "button",
                "text": {
                  "type": "plain_text",
                  "text": "View Logs"
                },
                "url": "https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }}"
              }
            ]
          }
        ]
      }

# Failure Notification
- name: 📢 Notify Failure
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
    payload: |
      {
        "text": "🚨 Build Failed",
        "blocks": [
          {
            "type": "header",
            "text": {
              "type": "plain_text",
              "text": "🚨 Deployment Failed"
            }
          },
          {
            "type": "section",
            "text": {
              "type": "mrkdwn",
              "text": "<!channel> *Production deployment failed!* Immediate action required."
            }
          },
          {
            "type": "section",
            "fields": [
              {
                "type": "mrkdwn",
                "text": "*Branch:*\n${{ github.ref_name }}"
              },
              {
                "type": "mrkdwn",
                "text": "*Triggered By:*\n${{ github.actor }}"
              }
            ]
          },
          {
            "type": "actions",
            "elements": [
              {
                "type": "button",
                "text": {
                  "type": "plain_text",
                  "text": "View Logs"
                },
                "url": "https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }}",
                "style": "danger"
              }
            ]
          }
        ]
      }
```

### 12.2 Email Notifications

GitHub Actions automatically sends email notifications for workflow failures to repository watchers. To customize:

```yaml
# Add to workflow
- name: 📧 Send Email Notification
  uses: dawidd6/action-send-mail@v3
  if: failure()
  with:
    server_address: smtp.gmail.com
    server_port: 465
    username: ${{ secrets.EMAIL_USERNAME }}
    password: ${{ secrets.EMAIL_PASSWORD }}
    subject: "🚨 Spendary Build Failed"
    to: team@example.com
    from: GitHub Actions
    body: |
      Build failed for ${{ github.repository }}
      
      Branch: ${{ github.ref_name }}
      Commit: ${{ github.sha }}
      Author: ${{ github.actor }}
      
      View logs: https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }}
```

### 12.3 GitHub Status Checks

GitHub automatically shows status checks on PRs. To add custom badges to README:

```markdown
# Spendary

![CI](https://github.com/username/spendary/workflows/CI/badge.svg)
![CD](https://github.com/username/spendary/workflows/CD%20-%20Production/badge.svg)
![Version](https://img.shields.io/github/v/tag/username/spendary)
![License](https://img.shields.io/github/license/username/spendary)
```

---

## 13. Security Best Practices

### 13.1 Prevent Secret Leaks

#### Pre-commit Hook (scripts/pre-commit)

```bash
#!/bin/bash

# Check for common secret patterns
if git diff --cached | grep -E 'ANDROID_KEYSTORE_PASSWORD|API_KEY|SECRET|PASSWORD'; then
  echo "❌ ERROR: Potential secret detected in commit!"
  echo "Please review your changes and remove any sensitive data."
  exit 1
fi

# Check for large files
large_files=$(git diff --cached --name-only | xargs -I {} sh -c 'stat -f%z "{}" 2>/dev/null || stat -c%s "{}" 2>/dev/null' | awk '$1 > 1048576 {print}')
if [ -n "$large_files" ]; then
  echo "⚠️  WARNING: Large files detected (>1MB)"
  echo "Consider using Git LFS or .gitignore"
fi

exit 0
```

Install hook:

```bash
chmod +x scripts/pre-commit
ln -s ../../scripts/pre-commit .git/hooks/pre-commit
```

#### .gitignore Security Additions

```gitignore
# Secrets - Critical
*.keystore
*.jks
*.p12
*.cer
*.mobileprovision
*.certSigningRequest
google-services.json
GoogleService-Info.plist
.env
.env.*
!.env.example
android/key.properties
android/gradle.properties
ios/Pods/
fastlane/report.xml
fastlane/README.md
fastlane/test_output

# Service Account Keys
*-service-account.json
*-firebase-adminsdk-*.json
AuthKey_*.p8

# Build Artifacts
*.apk
*.aab
*.ipa
*.app.dSYM.zip

# Logs (may contain sensitive data)
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
```

### 13.2 Branch Protection Rules

```yaml
Main Branch:
  Required status checks:
    ✅ CI - Lint & Type Check
    ✅ CI - Unit Tests
    ✅ CI - Android Build Check
    ✅ CI - iOS Build Check
  
  Pull request reviews:
    ✅ Required approvals: 1
    ✅ Dismiss stale reviews
    ✅ Require review from Code Owners
  
  Other restrictions:
    ✅ Require linear history
    ✅ Include administrators
    ✅ Restrict pushes (Release Managers only)
    ✅ Block force pushes
    ✅ Prevent deletion

Develop Branch:
  Required status checks:
    ✅ CI - Lint & Type Check
    ✅ CI - Unit Tests
  
  Pull request reviews:
    ✅ Required approvals: 1
  
  Other restrictions:
    ✅ Block force pushes
    ✅ Prevent deletion
```

### 13.3 Dependency Security

#### Dependabot Configuration (.github/dependabot.yml)

```yaml
version: 2
updates:
  # NPM dependencies
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 10
    reviewers:
      - "your-username"
    labels:
      - "dependencies"
      - "automated"
    commit-message:
      prefix: "chore"
      prefix-development: "chore"
      include: "scope"

  # GitHub Actions
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
    labels:
      - "dependencies"
      - "github-actions"

  # CocoaPods (iOS)
  - package-ecosystem: "cocoapods"
    directory: "/ios"
    schedule:
      interval: "weekly"
    labels:
      - "dependencies"
      - "ios"

  # Gradle (Android)
  - package-ecosystem: "gradle"
    directory: "/android"
    schedule:
      interval: "weekly"
    labels:
      - "dependencies"
      - "android"
```

#### Automated Security Scanning

```yaml
# .github/workflows/security-scan.yml (already included above)

# Additional: CodeQL Analysis
name: CodeQL Analysis

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 0 * * 1'

jobs:
  analyze:
    name: Analyze
    runs-on: ubuntu-latest
    permissions:
      security-events: write

    strategy:
      matrix:
        language: [ 'javascript' ]

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Initialize CodeQL
        uses: github/codeql-action/init@v2
        with:
          languages: ${{ matrix.language }}

      - name: Autobuild
        uses: github/codeql-action/autobuild@v2

      - name: Perform CodeQL Analysis
        uses: github/codeql-action/analyze@v2
```

### 13.4 Secrets Rotation Checklist

```yaml
Quarterly (Every 3 months):
  - [ ] Rotate Google Play Service Account
  - [ ] Rotate App Store Connect API Key
  - [ ] Rotate Slack Webhook (if team changes)
  - [ ] Review GitHub Action permissions
  - [ ] Audit access logs

Annually (Every year):
  - [ ] Renew iOS Distribution Certificate
  - [ ] Review and update Provisioning Profiles
  - [ ] Audit all team access
  - [ ] Update security policies

On Team Changes:
  - [ ] Revoke access for departed team members
  - [ ] Rotate all shared credentials
  - [ ] Update CODEOWNERS file
  - [ ] Review branch protection rules
```

---

## 14. Cost Optimization

### 14.1 GitHub Actions Cost Analysis

```yaml
Free Tier (Public Repos):
  - Unlimited minutes on Linux runners
  - Unlimited storage (artifacts for 90 days)
  - Unlimited concurrent jobs

Free Tier (Private Repos):
  - 2,000 minutes/month on Linux
  - 500 MB storage
  - 20 concurrent jobs

Paid Tiers (Private Repos):
  - Team: $4/user/month (3,000 minutes)
  - Enterprise: Custom pricing

Cost per Platform:
  - Linux: 1x multiplier
  - macOS: 10x multiplier (expensive!)
  - Windows: 2x multiplier

Example Monthly Cost (Private Repo):
  - 10 PRs/week × 4 weeks = 40 PR builds
  - 4 staging deploys/month
  - 2 production deploys/month
  
  CI (Linux):
    40 PRs × 15 min = 600 minutes
  
  CD Staging (Linux + macOS):
    4 × (20 min Linux + 40 min macOS) = 80 + 1,600 = 1,680 minutes
  
  CD Production (Linux + macOS):
    2 × (20 min Linux + 40 min macOS) = 40 + 800 = 840 minutes
  
  Total: 600 + 1,680 + 840 = 3,120 minutes
  Adjusted for macOS (10x): 600 + 16,000 + 8,000 = 24,600 minutes
  
  Free tier covers: 2,000 minutes
  Overage: 22,600 minutes × $0.008/min = $180.80/month
```

### 14.2 Optimization Strategies

#### Strategy 1: Reduce macOS Runner Usage

```yaml
# Only run iOS builds on tags (production)
# Use Linux for CI checks

jobs:
  ios-build-check:
    if: github.event_name == 'push' && startsWith(github.ref, 'refs/tags/')
    runs-on: macos-14
```

#### Strategy 2: Aggressive Caching

```yaml
# Cache npm dependencies
- name: Cache npm dependencies
  uses: actions/cache@v3
  with:
    path: ~/.npm
    key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-node-

# Cache Gradle
- name: Cache Gradle
  uses: actions/cache@v3
  with:
    path: |
      ~/.gradle/caches
      ~/.gradle/wrapper
    key: ${{ runner.os }}-gradle-${{ hashFiles('**/*.gradle*', '**/gradle-wrapper.properties') }}
    restore-keys: |
      ${{ runner.os }}-gradle-

# Cache CocoaPods
- name: Cache CocoaPods
  uses: actions/cache@v3
  with:
    path: ios/Pods
    key: ${{ runner.os }}-pods-${{ hashFiles('ios/Podfile.lock') }}
    restore-keys: |
      ${{ runner.os }}-pods-
```

#### Strategy 3: Concurrency Limits

```yaml
# Cancel in-progress runs on new push
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

#### Strategy 4: Self-Hosted Runners (Advanced)

```yaml
# For heavy usage, consider self-hosted runners
# Requires dedicated server/VM

jobs:
  build:
    runs-on: self-hosted  # Free after initial setup
    
# Pros:
# - No per-minute costs
# - Faster builds (custom hardware)
# - Persistent caches

# Cons:
# - Maintenance overhead
# - Initial hardware cost
# - Security responsibility
```

### 14.3 Cost Monitoring

```bash
# View usage in GitHub Settings
# Settings → Billing → Usage this month

# Set spending limit
# Settings → Billing → Spending limit

# Enable email alerts
# Settings → Billing → Alerts
```

---

## 15. Common Mistakes (And How to Avoid Them)

### Mistake #1: Hardcoding Secrets

```yaml
❌ WRONG:
env:
  API_KEY: "sk-1234567890abcdef"

✅ CORRECT:
env:
  API_KEY: ${{ secrets.API_KEY }}
```

### Mistake #2: Not Cleaning Up Artifacts

```yaml
❌ WRONG:
- name: Upload artifact
  uses: actions/upload-artifact@v3
  with:
    name: debug-apk
    path: android/app/build/outputs/apk/debug/*.apk
    # No retention specified = kept for 90 days (costs money!)

✅ CORRECT:
- name: Upload artifact
  uses: actions/upload-artifact@v3
  with:
    name: debug-apk
    path: android/app/build/outputs/apk/debug/*.apk
    retention-days: 7  # Keep for 1 week only
```

### Mistake #3: Running iOS Builds on Every PR

```yaml
❌ WRONG (Expensive!):
on:
  pull_request:  # Runs on EVERY PR
jobs:
  ios-build:
    runs-on: macos-14  # 10x cost multiplier!

✅ CORRECT:
on:
  pull_request:
    paths-ignore:
      - 'android/**'  # Only run if iOS files changed
jobs:
  ios-build:
    runs-on: macos-14
```

### Mistake #4: Not Using Build Caches

```yaml
❌ WRONG:
- name: Install dependencies
  run: npm install  # Always downloads everything

✅ CORRECT:
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'  # Caches node_modules

- name: Install dependencies
  run: npm ci  # Uses cache when possible
```

### Mistake #5: Forgetting to Clean Up Secrets

```yaml
❌ WRONG:
- name: Decode keystore
  run: echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 -d > keystore
# File stays on runner after job!

✅ CORRECT:
- name: Decode keystore
  run: echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 -d > keystore

- name: Build
  run: ./gradlew bundleRelease

- name: Cleanup
  if: always()
  run: rm -f keystore
```

### Mistake #6: Using Debug Builds for Production

```yaml
❌ WRONG:
- name: Build release
  run: ./gradlew assembleDebug  # Debug, not release!

✅ CORRECT:
- name: Build release
  run: ./gradlew bundleRelease  # Proper release build
```

### Mistake #7: No Timeout Limits

```yaml
❌ WRONG:
jobs:
  build:
    runs-on: ubuntu-latest
    # No timeout = can run forever if stuck

✅ CORRECT:
jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 30  # Fail after 30 minutes
```

### Mistake #8: Deploying Directly to Production

```yaml
❌ WRONG:
on:
  push:
    branches:
      - main  # Auto-deploys every push!

✅ CORRECT:
on:
  push:
    tags:
      - 'v*.*.*'  # Only deploy on version tags
```

### Mistake #9: Not Testing Before Merge

```yaml
❌ WRONG:
# No CI checks = broken code can be merged

✅ CORRECT:
# Branch protection rules:
- Require status checks to pass
- Require PR reviews
- Keep branch up to date
```

### Mistake #10: Ignoring Build Warnings

```yaml
❌ WRONG:
- name: Lint
  run: eslint .
  continue-on-error: true  # Ignores all lint errors!

✅ CORRECT:
- name: Lint
  run: eslint . --max-warnings 0  # Fail on any warnings
```

---

## 16. Troubleshooting Guide

### Issue #1: Android Build Fails with "Keystore not found"

```bash
Error: Keystore file not found

Solution:
1. Verify keystore is encoded correctly:
   base64 -i release.keystore | pbcopy

2. Check GitHub Secret:
   - Name: ANDROID_KEYSTORE_BASE64
   - Value: [base64 string]

3. Verify decode step in workflow:
   echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 -d > android/app/release.keystore

4. Check file path in build.gradle:
   storeFile file('release.keystore')
```

### Issue #2: iOS Build Fails with "No matching provisioning profiles"

```bash
Error: No provisioning profile found

Solution:
1. Check certificate expiration:
   security find-identity -v -p codesigning

2. Verify provisioning profile:
   - Download from Apple Developer Portal
   - Ensure bundle ID matches
   - Check expiration date

3. Re-encode and update secret:
   base64 -i profile.mobileprovision | pbcopy

4. Ensure Fastlane match is configured:
   fastlane match appstore --readonly
```

### Issue #3: Fastlane Upload Fails

```bash
Error: Invalid credentials

Solution:
1. For Android:
   - Verify service account has "Release Manager" role
   - Check JSON key is valid
   - Ensure app exists in Play Console

2. For iOS:
   - Verify App Store Connect API Key
   - Check Key ID and Issuer ID
   - Ensure key has "App Manager" role
```

### Issue #4: Tests Pass Locally, Fail in CI

```bash
Cause: Environment differences

Solution:
1. Check Node.js version:
   - Local: node --version
   - CI: Specified in workflow

2. Use npm ci instead of npm install:
   npm ci  # Installs exact versions from lock file

3. Clear caches:
   - Delete ~/.npm
   - Delete node_modules
   - npm ci

4. Run tests in same environment:
   docker run -it node:20 bash
   npm ci
   npm test
```

### Issue #5: Workflow Not Triggering

```bash
Check:
1. Workflow file location:
   Must be in .github/workflows/

2. YAML syntax:
   - Indentation (spaces, not tabs)
   - Valid YAML structure

3. Trigger configuration:
   on:
     push:
       branches:
         - main  # Must match exactly

4. Branch protection rules:
   - Workflow may be blocked by rules
```

### Issue #6: macOS Runner Out of Disk Space

```bash
Error: No space left on device

Solution:
1. Clean before build:
   - name: Free disk space
     run: |
       rm -rf ~/Library/Developer/Xcode/DerivedData
       rm -rf ~/Library/Caches/CocoaPods

2. Use smaller retention for artifacts

3. Clean after build:
   - name: Clean
     if: always()
     run: rm -rf ios/build
```

---

## 17. Quick Reference Checklist

### Pre-Flight Checklist (Before First Deploy)

```yaml
Repository Setup:
  ✅ .gitignore configured for secrets
  ✅ Branch protection rules enabled
  ✅ CODEOWNERS file created
  ✅ README updated with badges

Android Setup:
  ✅ Keystore generated
  ✅ Google Play Console app created
  ✅ Service account created with correct roles
  ✅ All Android secrets added to GitHub

iOS Setup:
  ✅ App created in App Store Connect
  ✅ Distribution certificate created
  ✅ Provisioning profile created
  ✅ API Key created
  ✅ All iOS secrets added to GitHub

Fastlane Setup:
  ✅ Fastlane installed (bundle install)
  ✅ android/fastlane/Fastfile configured
  ✅ ios/fastlane/Fastfile configured
  ✅ Tested locally: bundle exec fastlane beta

GitHub Actions:
  ✅ CI workflow created and tested
  ✅ CD staging workflow created
  ✅ CD production workflow created
  ✅ Workflows tested on feature branch

Notifications:
  ✅ Slack webhook configured
  ✅ Test notification sent

Documentation:
  ✅ Team trained on branching strategy
  ✅ Release process documented
  ✅ Rollback procedure documented
  ✅ Secrets rotation schedule set
```

### Release Day Checklist

```yaml
Pre-Release:
  ✅ All tests passing on develop
  ✅ Version bumped (npm run version:bump)
  ✅ Changelog generated
  ✅ Beta tested on TestFlight/Internal Testing
  ✅ No critical bugs reported

Release:
  ✅ Create release branch
  ✅ Open PR to main
  ✅ Request code review
  ✅ Merge to main
  ✅ Tag release (git tag v1.x.x)
  ✅ Push tag (triggers CD)

Post-Release:
  ✅ Monitor CI/CD pipeline
  ✅ Verify deployment to stores
  ✅ Check crash reports
  ✅ Monitor user feedback
  ✅ Merge main back to develop

Emergency:
  ✅ Rollback procedure ready
  ✅ Team on standby
  ✅ Slack alerts configured
```

---

## 18. Additional Resources

### Official Documentation

- [GitHub Actions](https://docs.github.com/en/actions)
- [Fastlane](https://docs.fastlane.tools/)
- [Google Play Console](https://support.google.com/googleplay/android-developer)
- [App Store Connect](https://developer.apple.com/app-store-connect/)

### Recommended Tools

- [Codecov](https://codecov.io/) - Code coverage reports
- [Sentry](https://sentry.io/) - Error tracking
- [Fastlane Match](https://docs.fastlane.tools/actions/match/) - Certificate management
- [Danger](https://danger.systems/) - PR automation

### Support Channels

- GitHub Actions Community: https://github.community/
- Fastlane Slack: https://fastlane-slackin.herokuapp.com/
- React Native Discord: https://discord.gg/reactnative

---

## 19. Conclusion

This CI/CD pipeline is production-ready and follows industry best practices. Key takeaways:

✅ **Automated everything** - Zero manual deployment steps
✅ **Security first** - Secrets properly managed and rotated
✅ **Fail-safe mechanisms** - Manual approval for production, rollback procedures
✅ **Cost optimized** - Caching, concurrency limits, selective builds
✅ **Well documented** - Team can follow and maintain

**Next Steps:**
1. Set up repository structure
2. Configure GitHub secrets
3. Install Fastlane
4. Create workflows
5. Test on feature branch
6. Deploy to staging
7. Monitor and iterate

**Remember:**
- Start with staging deployments
- Use staged rollouts for production
- Monitor crash reports closely
- Keep documentation updated
- Rotate secrets regularly

Good luck with your deployment! 🚀
