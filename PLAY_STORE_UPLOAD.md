# 🚀 Play Store Upload Guide - Spendary

**Step-by-step guide to publish your app on Google Play Store**

---

## ✅ Prerequisites Check

Before uploading, verify you have:

- [x] Production AAB file (37 MB at `android/app/build/outputs/bundle/release/app-release.aab`)
- [x] App signed with release keystore
- [x] Version: 1.0.0 (versionCode: 1)
- [ ] Google Play Developer account ($25 one-time fee)
- [ ] App icon (512x512 PNG)
- [ ] Screenshots (minimum 2-8 images)
- [ ] Privacy Policy URL or text
- [ ] App descriptions written

---

## 🎯 Step 1: Create Google Play Developer Account

**If you don't have one yet:**

1. Go to [Google Play Console](https://play.google.com/console)
2. Sign in with your Google account
3. Pay the **$25 one-time registration fee**
4. Complete your account details:
   - Developer name: "Spendary" or your name
   - Email address for users
   - Phone number
5. Accept the Developer Distribution Agreement
6. Set up your payment profile (for future paid apps/in-app purchases)

⏱️ **Processing time:** Usually instant, but can take up to 48 hours

---

## 🎨 Step 2: Create Required Assets

### App Icon (Required)
Create a **512x512 PNG** icon with:
- No transparency
- 32-bit PNG
- Maximum 1 MB

**Quick option:** Use an online tool like:
- [App Icon Generator](https://www.appicon.co/)
- [Icon Kitchen](https://icon.kitchen/)

**Your icon should:**
- Show the 💰 emoji or money symbol
- Use your brand color (#4A90E2 blue)
- Have "Spendary" text (optional)

### Screenshots (Required - minimum 2)
Take screenshots of your app (phone screenshots):
- **Minimum:** 2 screenshots
- **Recommended:** 4-8 screenshots
- **Format:** JPEG or 24-bit PNG (no alpha)
- **Dimensions:** 
  - 16:9 aspect ratio OR
  - 9:16 aspect ratio (portrait - recommended for mobile)
- **Recommended size:** 1080x1920 or 1440x2560

**What to screenshot:**
1. 📊 Home screen with expense list
2. ➕ Add expense screen
3. 📈 Summary/Reports screen
4. ⚙️ Settings screen

**How to take screenshots:**
```bash
# Run app on emulator or device
npx react-native run-android

# Take screenshots using:
# - Android Studio (Device Manager → Screenshot)
# - Device screenshot (Power + Volume Down)
# - Or use: adb shell screencap -p /sdcard/screenshot.png
```

### Privacy Policy (Required)
Since your app uses:
- Local storage (AsyncStorage)
- Local notifications

You need a privacy policy. Create one using:
- [Privacy Policy Generator](https://www.privacypolicygenerator.info/)
- [App Privacy Policy Generator](https://app-privacy-policy-generator.firebaseapp.com/)

**Quick Privacy Policy Template:**
```
Privacy Policy for Spendary

Last updated: February 6, 2026

Data Storage:
- All expense data is stored locally on your device
- We do not collect, transmit, or store any personal data on external servers
- Your data never leaves your device

Notifications:
- The app requests notification permissions to send daily reminders
- Notifications are generated locally on your device
- No data is shared with third parties

Contact:
- Email: your-email@example.com
```

Host this on:
- GitHub Pages (free)
- Your personal website
- Google Sites (free)

---

## 📝 Step 3: Prepare App Descriptions

### Short Description (80 characters max)
```
Track daily expenses and income with smart budgeting and insights
```

### Full Description (4000 characters max)
```
Spendary - Your Smart Expense Tracker

Take control of your finances with Spendary, the simple and powerful expense tracking app that helps you manage your daily spending.

KEY FEATURES:

💰 Easy Expense Tracking
• Quickly add expenses and income
• Categorize transactions
• Add notes and descriptions
• Date-based tracking

📊 Smart Insights
• View daily, weekly, and monthly summaries
• See spending patterns
• Track balance in real-time
• Visual reports and charts

🔔 Daily Reminders
• Set custom reminder times
• Never forget to log expenses
• Stay on top of your budget

🎨 Beautiful Design
• Clean, intuitive interface
• Smooth animations
• Dark mode support
• Easy navigation

🔒 Privacy First
• All data stored locally on your device
• No account required
• No ads
• Completely free

WHY SPENDARY?

Simple: No complicated setup - start tracking in seconds
Fast: Add expenses with just a few taps
Private: Your financial data stays on your device
Free: No subscriptions, no hidden costs

Perfect for:
• Daily expense tracking
• Budget management
• Personal finance monitoring
• Spending analysis

Download Spendary today and start your journey to better financial habits!

SUPPORT
Have questions or feedback? Contact us at: your-email@example.com
```

### Category
Choose: **Finance**

### Tags/Keywords
```
expense tracker, budget, finance, money manager, spending tracker, personal finance, daily expenses, income tracker, budget planner, expense manager
```

---

## 🎮 Step 4: Create App in Play Console

1. **Go to Play Console:** [console.play.google.com](https://play.google.com/console)

2. **Create App:**
   - Click "Create app"
   - App name: **Spendary**
   - Default language: **English (United States)**
   - App or game: **App**
   - Free or paid: **Free**
   - Accept declarations

3. **Set up your app:**

### Dashboard → Set up your app

**a) App access**
- Select: "All functionality is available without restrictions"
- (Your app doesn't require login)

**b) Ads**
- Select: "No, my app does not contain ads"

**c) Content rating**
- Click "Start questionnaire"
- Category: Finance
- Answer questions (all "No" for violence, etc.)
- Get rating (likely: Everyone)

**d) Target audience**
- Target age: **Adults (18+)**
- Appeals to children: **No**

**e) News app**
- Select: **No**

**f) COVID-19 contact tracing/status**
- Select: **No**

**g) Data safety**
- Click "Start"
- Data collection: "Yes, we collect data" (local storage)
- Data types: Check "Financial info" (expense data)
- Data sharing: "No, we don't share user data"
- Data security: 
  - "Data is encrypted in transit": No (local only)
  - "Data is encrypted at rest": No (user's device storage)
  - "Users can request data deletion": Yes
- Privacy policy URL: [Your privacy policy URL]

**h) Government apps**
- Select: **No**

**i) Financial features**
- Select: **No** (unless you add payment features)

---

## 📦 Step 5: Upload Your App

### Main store listing (Dashboard → Main store listing)

1. **App details:**
   - Short description: (paste from Step 3)
   - Full description: (paste from Step 3)

2. **Graphics:**
   - **App icon:** Upload 512x512 PNG
   - **Feature graphic:** 1024x500 PNG (optional but recommended)
     - Create using Canva or similar
     - Show app mockup or key feature
   - **Phone screenshots:** Upload 2-8 screenshots
   - **Tablet screenshots:** (Optional)

3. **Categorization:**
   - App category: **Finance**
   - Tags: (Add relevant tags)

4. **Contact details:**
   - Email: your-email@example.com
   - Phone: (optional)
   - Website: (optional)

5. **Save**

### Production release (Dashboard → Production)

1. **Create new release:**
   - Click "Create new release"

2. **Upload AAB:**
   - Click "Upload"
   - Select: `android/app/build/outputs/bundle/release/app-release.aab`
   - Wait for upload and processing (2-5 minutes)

3. **Release name:**
   - Enter: **1.0.0** (initial release)

4. **Release notes:**
   ```
   Initial release of Spendary!
   
   Features:
   • Track daily expenses and income
   • View spending summaries
   • Set daily reminders
   • Beautiful, intuitive interface
   • Privacy-first - all data stored locally
   ```

5. **Review:**
   - Click "Save"
   - Click "Review release"

6. **Send for review:**
   - Review all information
   - Click "Start rollout to Production"
   - Confirm

---

## ⏱️ Step 6: Wait for Review

**Review timeline:**
- Usually takes 1-3 days
- Can take up to 7 days for first app
- You'll get email notifications

**During review, Google checks:**
- App functionality
- Content policy compliance
- Data safety accuracy
- Proper permissions usage

**Status in Play Console:**
- "Pending publication" → Under review
- "Published" → Live on Play Store! 🎉

---

## 🎉 Step 7: After Approval

Once approved and published:

1. **Share your app:**
   - Play Store URL: `https://play.google.com/store/apps/details?id=com.riddhi.spendary`
   - Share on social media
   - Add to your portfolio

2. **Monitor:**
   - Check crash reports
   - Read user reviews
   - Monitor ratings

3. **Update later:**
   - Bump version: `node scripts/increment-version.js patch`
   - Build new AAB: `cd android && ./gradlew bundleRelease`
   - Upload to Play Console

---

## 🚀 Quick Upload Commands

If you need to rebuild the AAB:

```bash
# Clean build
cd android
./gradlew clean

# Build release AAB
./gradlew bundleRelease

# AAB location
cd app/build/outputs/bundle/release/
ls -lh app-release.aab
```

---

## 📱 Using Service Account (For Automated CI/CD Deployments)

**NEW PROCESS (Updated Feb 2026)** - Service accounts are now created directly in Google Cloud Console:

### Step 1: Create Service Account in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create one linked to Google Play)
3. Navigate to **IAM & Admin → Service Accounts**
4. Click **+ CREATE SERVICE ACCOUNT**
5. Configure:
   - Name: `spendary-deploy`
   - ID: `spendary-deploy`
   - Description: `Service account for automated Play Store deployments via Fastlane/CI-CD`
6. Click **CREATE AND CONTINUE**
7. Skip role assignment → **CONTINUE** → **DONE**

### Step 2: Create JSON Key

1. Click on the newly created service account
2. Go to **KEYS** tab
3. Click **ADD KEY → Create new key**
4. Choose **JSON** format
5. Click **CREATE**
6. Save the downloaded JSON file securely

### Step 3: Link to Play Console and Grant Permissions

1. Go to [Play Console](https://play.google.com/console)
2. **Setup → API access**
3. Under "Service accounts", find your service account
   - If not listed: Click **Link a service account** → Enter email: `spendary-deploy@YOUR_PROJECT_ID.iam.gserviceaccount.com`
4. Click **Grant access**
5. Permissions to grant:
   - **App permissions:** Select your app (Spendary)
   - **Account permissions:**
     - ✅ Releases → Create and edit releases
     - ✅ Releases → Rollout releases to production
     - Or choose: **Admin (all permissions)**
6. Click **Invite user** → **Send invitation**

### Step 4: Test with Fastlane (Local)

```bash
# Navigate to android folder
cd android

# Copy the JSON key to fastlane directory
cp ~/Downloads/dailyexpenseapp-*.json fastlane/google-play-service-account.json

# Install Fastlane if not already installed
bundle install --path vendor/bundle

# Test deployment to Internal Testing
bundle exec fastlane beta
```

**Expected output:**
```
Successfully uploaded to Google Play Internal Testing! 🎉
```

### Step 5: Set Up for CI/CD

For GitHub Actions automated deployments:

```bash
# Encode the JSON file for GitHub Secrets
base64 -i fastlane/google-play-service-account.json | pbcopy
```

Then add to GitHub:
- Go to: Repository → Settings → Secrets → Actions
- Name: `GOOGLE_PLAY_SERVICE_ACCOUNT`
- Value: (Paste the base64 encoded content)

**Important Security Notes:**
- ✅ The JSON file is already in `.gitignore` - never commit it!
- ✅ Delete `fastlane/google-play-service-account.json` after testing
- ✅ Only the base64 version goes to GitHub Secrets
- ✅ Store the original JSON file in a secure password manager
- ⚠️ This key has full access to your Play Console - treat it like a password!

---

## ❌ Common Issues & Solutions

### Issue: "Upload failed - version conflict"
**Solution:** Increment versionCode in `android/app/build.gradle`
```gradle
versionCode 2  // Increment this
```

### Issue: "Your app contains policy violations"
**Solution:** 
- Check all permissions in AndroidManifest.xml
- Ensure privacy policy covers all data usage
- Remove any unnecessary permissions

### Issue: "Screenshots don't meet requirements"
**Solution:**
- Use 1080x1920 or 1440x2560 resolution
- Ensure 24-bit PNG or JPEG (no transparency)
- Minimum 2 screenshots

### Issue: "Need privacy policy"
**Solution:**
- Create using template above
- Host on GitHub Pages, Google Sites, or your website
- Add URL in Data safety section

---

## ✅ Final Checklist

Before clicking "Start rollout to Production":

- [ ] App tested thoroughly on real device
- [ ] All screenshots uploaded (minimum 2)
- [ ] App icon uploaded (512x512)
- [ ] Privacy policy URL added
- [ ] Short & full descriptions written
- [ ] Content rating completed
- [ ] Data safety section completed
- [ ] AAB file uploaded successfully
- [ ] Release notes written
- [ ] No policy violations
- [ ] Contact email provided

---

## 📞 Support

**Google Play Console Help:**
- [Help Center](https://support.google.com/googleplay/android-developer)
- [Policy Center](https://play.google.com/console/about/guides/policycenter/)

**Issues with this guide?**
- Check PRODUCTION_CHECKLIST.md
- Review BUILD.md

---

**Good luck with your launch! 🚀**

Once published, your app will be at:
`https://play.google.com/store/apps/details?id=com.riddhi.spendary`
