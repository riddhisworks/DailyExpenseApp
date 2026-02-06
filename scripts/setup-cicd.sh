#!/bin/bash

# Setup CI/CD - Run this script to configure your environment

echo "🚀 Setting up Spendary CI/CD Pipeline..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed."; exit 1; }
command -v git >/dev/null 2>&1 || { echo "❌ Git is required but not installed."; exit 1; }
command -v bundle >/dev/null 2>&1 || { echo "❌ Bundler is required. Install with: gem install bundler"; exit 1; }

echo "✅ Prerequisites check passed"

# Install Fastlane
echo ""
echo "📦 Installing Fastlane..."
cd android
bundle install
cd ..

echo "✅ Fastlane installed"

# Set up Git hooks
echo ""
echo "🪝 Setting up Git hooks..."
cp scripts/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
chmod +x scripts/increment-version.js
chmod +x scripts/generate-changelog.js

echo "✅ Git hooks configured"

# Create .env from example
if [ ! -f .env ]; then
  echo ""
  echo "📝 Creating .env file..."
  cp .env.example .env
  echo "✅ .env created - please update with your values"
else
  echo "⏭️  .env already exists"
fi

# Verify Fastlane
echo ""
echo "🔍 Verifying Fastlane setup..."
cd android
bundle exec fastlane --version
cd ..

echo ""
echo "✅ CI/CD setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Update .env with your configuration"
echo "   2. Configure GitHub Secrets (see RELEASE_WORKFLOW.md)"
echo "   3. Create a GitHub repository and push your code"
echo "   4. Set up Google Play Console service account"
echo "   5. Test staging deployment: git push origin develop"
echo ""
echo "📚 Documentation:"
echo "   - Full guide: CI_CD_COMPLETE_GUIDE.md"
echo "   - Quick start: RELEASE_WORKFLOW.md"
echo ""
