#!/bin/bash

# Quick Setup - Install Fastlane using system Ruby

echo "🚀 Quick CI/CD Setup for Spendary..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed."; exit 1; }
command -v git >/dev/null 2>&1 || { echo "❌ Git is required but not installed."; exit 1; }

echo "✅ Prerequisites check passed"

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

echo ""
echo "⚠️  Note: Fastlane installation requires development tools."
echo ""
echo "To install Fastlane:"
echo "  1. Install Xcode Command Line Tools (if not already):"
echo "     xcode-select --install"
echo ""
echo "  2. Then install Fastlane:"
echo "     cd android && bundle install --path vendor/bundle"
echo ""
echo "✅ Basic CI/CD setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Install Fastlane (see above)"
echo "   2. Configure GitHub Secrets (see IMPLEMENTATION_SUMMARY.md)"
echo "   3. Create GitHub repository and push code"
echo "   4. Test the pipeline with a feature branch"
echo ""
echo "📚 Documentation:"
echo "   - Setup Guide: IMPLEMENTATION_SUMMARY.md"
echo "   - Workflow: RELEASE_WORKFLOW.md"
echo "   - Complete Guide: CI_CD_COMPLETE_GUIDE.md"
echo ""
