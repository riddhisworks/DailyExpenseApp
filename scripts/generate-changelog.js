#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
  // Get the last two tags
  const tags = execSync('git tag --sort=-version:refname')
    .toString()
    .trim()
    .split('\n');
  
  const latestTag = tags[0];
  const previousTag = tags[1] || 'HEAD~10'; // Fallback to last 10 commits

  console.log(`Generating changelog from ${previousTag} to ${latestTag}...\n`);

  // Get commits between tags
  const commits = execSync(
    `git log ${previousTag}..${latestTag} --pretty=format:"- %s (%h)" --no-merges`
  )
    .toString()
    .trim();

  // Categorize commits
  const features = [];
  const fixes = [];
  const chores = [];
  const others = [];

  commits.split('\n').forEach(commit => {
    if (commit.match(/^- feat/i)) {
      features.push(commit.replace(/^- feat:\s*/i, '- '));
    } else if (commit.match(/^- fix/i)) {
      fixes.push(commit.replace(/^- fix:\s*/i, '- '));
    } else if (commit.match(/^- chore/i)) {
      chores.push(commit.replace(/^- chore:\s*/i, '- '));
    } else {
      others.push(commit);
    }
  });

  // Build changelog
  let changelog = `# Changelog - ${latestTag}\n\n`;
  
  if (features.length > 0) {
    changelog += `## ✨ New Features\n\n${features.join('\n')}\n\n`;
  }
  
  if (fixes.length > 0) {
    changelog += `## 🐛 Bug Fixes\n\n${fixes.join('\n')}\n\n`;
  }
  
  if (chores.length > 0) {
    changelog += `## 🔧 Maintenance\n\n${chores.join('\n')}\n\n`;
  }
  
  if (others.length > 0) {
    changelog += `## 📦 Other Changes\n\n${others.join('\n')}\n\n`;
  }

  // Write to file
  const changelogPath = path.join(__dirname, '..', 'CHANGELOG.md');
  
  let existingChangelog = '';
  if (fs.existsSync(changelogPath)) {
    existingChangelog = fs.readFileSync(changelogPath, 'utf8');
  }

  const finalChangelog = changelog + existingChangelog;
  fs.writeFileSync(changelogPath, finalChangelog);

  console.log('✅ Changelog generated successfully!');
  console.log(changelog);

} catch (error) {
  console.error('❌ Error generating changelog:', error.message);
  process.exit(1);
}
