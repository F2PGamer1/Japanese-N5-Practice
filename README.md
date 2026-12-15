# Nihongo × বাংলা — Japanese Learning Studio

A Japanese-learning web app with Bengali explanations, JLPT practice, vocabulary, kanji, kana, grammar, and study tools.

## Live website

[Open Nihongo × বাংলা](https://f2pgamer1.github.io/Japanese-N5-Practice/)

## Android APK

<details>
<summary><strong>Download the latest Android APK build</strong></summary>

- **APK artifact:** [Download Nihongo-Bangla-Android-APK.zip](https://api.github.com/repos/F2PGamer1/Japanese-N5-Practice/actions/artifacts/16920210075/zip)
- **Build details and artifact download page:** [GitHub Actions — Build Android APK](https://github.com/F2PGamer1/Japanese-N5-Practice/actions/runs/49620581559)
- **Build status:** Successful
- **Built from commit:** `ba62009dc38f69b4f05ab139f2c2200916413d44`
- **Artifact expires:** 14 January 2027

The ZIP contains `app-debug.apk`. Download and extract the ZIP, then open the APK on your Android phone to install it. Android may ask you to allow installation from your browser or file manager.

This is a debug APK, not a Play Store release. The GitHub Actions artifact is temporary and expires on the date above; use the Actions page for the latest build.

</details>

## Development

Requirements: Node.js 22 or later.

```bash
npm install
npm run dev
```

Create a production web build:

```bash
npm run build
```

Build the Android app locally (Android Studio / SDK and Java 21 required):

```bash
APP_TARGET=android npm run build
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

## Automated builds

- [Website build and deployment workflow](https://github.com/F2PGamer1/Japanese-N5-Practice/actions/workflows/pages.yml)
- [Android APK workflow](https://github.com/F2PGamer1/Japanese-N5-Practice/actions/workflows/android-apk.yml)
