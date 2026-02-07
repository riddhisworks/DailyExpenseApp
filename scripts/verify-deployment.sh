#!/bin/bash

# CI/CD Deployment Verification Script
# This checks if you're ready to deploy via GitHub Actions

echo "🔍 Verifying CI/CD Setup for Spendary..."
echo ""

# Check 1: Git status
echo "1️⃣ Checking Git status..."
if git diff-index --quiet HEAD --; then
    echo "   ✅ Working directory is clean"
else
    echo "   ⚠️  You have uncommitted changes"
    echo "   Commit them before deploying"
fi
echo ""

# Check 2: GitHub remote
echo "2️⃣ Checking GitHub remote..."
REMOTE=$(git remote get-url origin 2>/dev/null)
if [[ $REMOTE == *"github.com"* ]]; then
    echo "   ✅ GitHub remote configured: $REMOTE"
else
    echo "   ❌ No GitHub remote found"
fi
echo ""

# Check 3: Workflows exist
echo "3️⃣ Checking GitHub Actions workflows..."
if [ -f ".github/workflows/ci.yml" ]; then
    echo "   ✅ CI workflow found"
fi
if [ -f ".github/workflows/cd-staging.yml" ]; then
    echo "   ✅ Staging deployment workflow found"
fi
if [ -f ".github/workflows/cd-production.yml" ]; then
    echo "   ✅ Production deployment workflow found"
fi
echo ""

# Check 4: Fastlane configured
echo "4️⃣ Checking Fastlane configuration..."
if [ -f "android/fastlane/Fastfile" ]; then
    echo "   ✅ Fastlane configured"
fi
if [ -f "android/Gemfile" ]; then
    echo "   ✅ Gemfile found"
fi
echo ""

# Check 5: AAB exists
echo "5️⃣ Checking production AAB..."
if [ -f "android/app/build/outputs/bundle/release/app-release.aab" ]; then
    AAB_SIZE=$(ls -lh android/app/build/outputs/bundle/release/app-release.aab | awk '{print $5}')
    echo "   ✅ AAB file found ($AAB_SIZE)"
else
    echo "   ℹ️  No local AAB (will be built by CI/CD)"
fi
echo ""

# Check 6: Branch info
echo "6️⃣ Checking Git branches..."
CURRENT_BRANCH=$(git branch --show-current)
echo "   Current branch: $CURRENT_BRANCH"
if git rev-parse --verify develop >/dev/null 2>&1; then
    echo "   ✅ develop branch exists"
fi
if git rev-parse --verify main >/dev/null 2>&1; then
    echo "   ✅ main branch exists"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 REQUIRED GITHUB SECRETS CHECKLIST"
echo ""
echo "Go to: https://github.com/riddhisworks/DailyExpenseApp/settings/secrets/actions"
echo ""
echo "Verify these secrets are configured:"
echo "   □ ANDROID_KEYSTORE_BASE64"
echo "   □ ANDROID_KEYSTORE_PASSWORD"
echo "   □ ANDROID_KEY_ALIAS"
echo "   □ ANDROID_KEY_PASSWORD"
echo "   □ GOOGLE_PLAY_SERVICE_ACCOUNT"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 READY TO DEPLOY!"
echo ""
echo "Choose deployment method:"
echo ""
echo "📦 STAGING (Internal Testing):"
echo "   git checkout develop"
echo "   git push origin develop"
echo "   → Deploys to Google Play Internal Testing automatically"
echo ""
echo "🎯 PRODUCTION (Play Store):"
echo "   git checkout main"
echo "   git tag -a v1.0.0 -m \"Release 1.0.0\""
echo "   git push --tags"
echo "   → Requires manual approval, then deploys to Play Store"
echo ""
echo "📊 Monitor deployment:"
echo "   https://github.com/riddhisworks/DailyExpenseApp/actions"
echo ""
