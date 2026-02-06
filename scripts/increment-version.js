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

console.log(`✅ Version bumped to ${newVersion}`);
console.log(`   - package.json: ${newVersion}`);
console.log(`   - Android: ${newVersion}`);
