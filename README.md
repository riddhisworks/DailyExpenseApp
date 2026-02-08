# Spendary - Daily Expense Tracker

A privacy-focused, offline-first expense tracking app built with React Native.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React Native](https://img.shields.io/badge/React%20Native-0.83.1-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)

## ✨ Features

- **📊 Expense & Income Tracking** - Add, edit, and delete transactions with ease
- **👆 Swipe Gestures** - Swipe left on any expense to quickly edit or delete
- **🎯 Smart Onboarding** - First-time users get an interactive tutorial
- **💫 Splash Screen** - Professional branding on app launch
- **📅 Date Navigation** - View expenses by date with calendar picker
- **📈 Monthly Summary** - Visual insights with charts and category breakdown
- **🔔 Daily Reminders** - Optional notifications to log your expenses
- **🔒 Privacy First** - All data stored locally, no cloud, no tracking
- **⚡ Offline-First** - Works completely offline, no internet required

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run tests
npm test
```

## 📦 Production Build

### Android AAB (Google Play Store)
```bash
cd android
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

### APK (Direct Installation)
```bash
cd android
./gradlew assembleRelease
```

See [BUILD.md](BUILD.md) for detailed build instructions.

## 🏗 Architecture

- **State Management**: Zustand
- **Storage**: AsyncStorage
- **Navigation**: React Navigation
- **Notifications**: Notifee (local only)
- **Language**: TypeScript
- **Testing**: Jest + React Test Renderer

## 📁 Project Structure

```
src/
├── components/         # Reusable UI components
│   └── SwipeableExpenseItem.tsx
├── screens/           # App screens
│   ├── SplashScreen.tsx
│   ├── OnboardingScreen.tsx
│   ├── HomeScreen.tsx
│   ├── AddExpenseScreen.tsx
│   ├── SummaryScreen.tsx
│   └── SettingsScreen.tsx
├── services/          # Business logic
│   └── notificationService.ts
├── store/            # State management
│   └── expenseStore.ts
└── types/            # TypeScript definitions
    └── expense.ts
```

## 🧪 Testing

Comprehensive test suite covering:
- Expense store operations (CRUD)
- Notification service
- AsyncStorage persistence
- Reminder settings

```bash
npm test
```

## 📱 Screenshots

*Add your screenshots here once you take them*

## 🔧 Configuration

### App Name & Bundle ID
- **App Name**: Spendary
- **Display Name**: Spendary
- **Bundle ID**: com.riddhi.spendary

### Versioning
- **Version**: 1.0.0
- **Version Code**: 1

Update in:
- `package.json`
- `android/app/build.gradle`

## 🔐 Security

- Production keystore: `android/app/release.keystore`
- See [android/KEYSTORE.md](android/KEYSTORE.md) for details
- **Important**: Never commit keystore to version control

## 📋 Pre-Launch Checklist

See [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) for a complete list of tasks before publishing to Play Store.

### Essential Items
- [ ] High-quality app icon (512x512)
- [ ] Screenshots (minimum 2)
- [ ] Privacy Policy URL
- [ ] App description
- [ ] Google Play Developer account

## 🎯 Roadmap

### v1.0.0 (Current)
- ✅ Basic expense tracking
- ✅ Swipe gestures
- ✅ Splash & onboarding
- ✅ Daily reminders
- ✅ Monthly summary

### v1.1.0 (Planned)
- [ ] Data export (CSV)
- [ ] Budget goals
- [ ] Dark mode
- [ ] Widgets
- [ ] Recurring expenses

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome!

## 📄 License

Private - All rights reserved

## 👨‍💻 Author

Riddhi

## 📞 Support

For issues or questions: [Your Email]

---

**Built with ❤️ using React Native**

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
# Test automated deployment
