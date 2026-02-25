# Branding Assets

Place your source app logo here:

- `app-logo-1024.png` (required, 1024x1024 PNG)

Then run:

```bash
bash scripts/generate-icons.sh
```

This will generate:

- Android launcher icons (`mipmap-*`)
- iOS app icons (`ios/DailyExpenseApp/Images.xcassets/AppIcon.appiconset`)
- Android notification small icon uses vector resource (`ic_stat_notification`) already configured in code.
