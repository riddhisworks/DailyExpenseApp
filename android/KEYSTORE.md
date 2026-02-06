# Keystore Configuration

## Production Release Keystore

The production keystore is located at: `android/app/release.keystore`

**Keystore Details:**
- **Alias:** dailyexpenseapp-key
- **Store Password:** dailyexpense2026
- **Key Password:** dailyexpense2026
- **Validity:** 10,000 days

## Security Note

⚠️ **IMPORTANT**: For production apps, you should:
1. Use a strong, unique password
2. Store keystore credentials securely (never commit to git)
3. Keep backup of keystore in a secure location
4. Never share keystore file or passwords publicly

## Recommended Production Setup

For real production apps, use environment variables or a gradle.properties file:

```bash
# Add to ~/.gradle/gradle.properties (NOT in project)
DAILYEXPENSE_RELEASE_STORE_FILE=release.keystore
DAILYEXPENSE_RELEASE_KEY_ALIAS=dailyexpenseapp-key
DAILYEXPENSE_RELEASE_STORE_PASSWORD=your_secure_password
DAILYEXPENSE_RELEASE_KEY_PASSWORD=your_secure_password
```

Then update build.gradle to read from properties instead of hardcoding.
