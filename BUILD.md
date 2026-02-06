# Production Build Guide

## Prerequisites

- Android SDK installed
- JDK 17 or higher
- React Native CLI
- All dependencies installed (`npm install`)

## Build Steps

### 1. Clean Previous Builds

```bash
cd android
./gradlew clean
```

### 2. Build Release AAB

```bash
./gradlew bundleRelease
```

The AAB will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

### 3. Build Release APK (Optional)

```bash
./gradlew assembleRelease
```

The APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`

## Testing the Release Build

### Install on Device

```bash
# For APK
adb install android/app/build/outputs/apk/release/app-release.apk

# For AAB (requires bundletool)
bundletool build-apks --bundle=android/app/build/outputs/bundle/release/app-release.aab --output=app.apks
bundletool install-apks --apks=app.apks
```

## Google Play Store Submission

1. Upload `app-release.aab` to Google Play Console
2. Complete store listing information
3. Set up pricing & distribution
4. Submit for review

## Version Management

Update version numbers in:
- `package.json` - version field
- `android/app/build.gradle` - versionCode and versionName

## ProGuard Configuration

The release build includes:
- Code minification (ProGuard enabled)
- Resource shrinking
- Optimized bundle size

ProGuard rules are in: `android/app/proguard-rules.pro`
