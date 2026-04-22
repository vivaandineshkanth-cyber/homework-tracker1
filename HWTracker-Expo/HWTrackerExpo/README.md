# HW Tracker — Expo / React Native WebView App

Wraps the Homework Tracker PWA in a native Android app using Expo.
Build the APK entirely in the cloud — **no Android Studio, no SDK required.**

---

## What you need

- **Node.js** (v18+) → https://nodejs.org
- A free **Expo account** → https://expo.dev/signup
- A terminal (Mac Terminal, Windows PowerShell, or any shell)

That's it. The APK is built on Expo's cloud servers.

---

## Step-by-step: Build your APK

### 1. Install dependencies

Unzip this folder, open a terminal inside `HWTrackerExpo/`, and run:

```bash
npm install
```

### 2. Install the Expo + EAS CLI tools

```bash
npm install -g expo-cli eas-cli
```

### 3. Log in to Expo

```bash
eas login
```
Enter the email and password for your Expo account.

### 4. Link the project to your Expo account

```bash
eas init
```
This generates a unique project ID and fills it into `app.json` automatically.

### 5. Build the APK (free cloud build)

```bash
eas build --platform android --profile preview
```

- This uploads your code to Expo's build servers
- Takes about **5–10 minutes**
- When done, you get a **download link for the APK**
- The APK is also saved in your Expo dashboard at https://expo.dev

### 6. Install on your Android phone

**Option A — direct download:**
Open the APK download link on your Android phone and tap Install.
(You may need to allow "Install from unknown sources" in Settings → Security)

**Option B — via ADB:**
```bash
adb install hw-tracker.apk
```

---

## Running locally for development (optional)

If you want to preview the app during development:

```bash
npm start
```

Then scan the QR code with the **Expo Go** app on your phone
(available on Google Play Store).

---

## Building for Google Play (AAB format)

When you're ready to publish:

```bash
eas build --platform android --profile production
```

This builds an `.aab` (Android App Bundle) which you upload to
Google Play Console.

---

## Project structure

```
HWTrackerExpo/
├── pwa/                  ← Your full PWA (bundled inside the app)
│   ├── index.html
│   └── sw.js
├── src/
│   └── App.js            ← React Native WebView wrapper
├── assets/               ← App icon & splash (replace with your own PNGs)
├── app.json              ← Expo app config (name, package ID, etc.)
├── eas.json              ← EAS Build profiles
├── package.json
└── babel.config.js
```

---

## Customising the app

| What                  | Where                          |
|-----------------------|--------------------------------|
| App name              | `app.json` → `name`            |
| Package ID            | `app.json` → `android.package` |
| App icon              | Replace `assets/icon.png`      |
| Splash screen         | Replace `assets/splash.png`    |
| PWA content           | Files in `pwa/`                |

After any change, run `eas build` again to get a new APK.

---

## Assets needed (create before building)

Expo requires these image files in the `assets/` folder.
Create them or replace with your own:

| File                        | Size      | Notes                     |
|-----------------------------|-----------|---------------------------|
| `assets/icon.png`           | 1024×1024 | App icon (square)         |
| `assets/splash.png`         | 1284×2778 | Splash screen image       |
| `assets/adaptive-icon.png`  | 1024×1024 | Android adaptive icon fg  |

**Quick placeholder icons:** Run this in your terminal to generate
simple placeholder PNGs using ImageMagick (if installed):

```bash
mkdir -p assets
convert -size 1024x1024 xc:#0D1A4A assets/icon.png
convert -size 1024x1024 xc:#0D1A4A assets/adaptive-icon.png
convert -size 1284x2778 xc:#070D24 assets/splash.png
```

Or simply download any 1024×1024 PNG and rename it `icon.png`.
