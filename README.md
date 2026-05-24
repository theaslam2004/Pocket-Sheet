# Pocket Sheet

Pocket Sheet is a mobile-first Android expense tracker for daily expenses, monthly salary planning, and borrowed/lent money reminders.

## What It Does

- Add daily expenses with amount, category, payment mode, note, and date.
- Auto-suggest frequent expenses in Quick Add.
- Lock monthly salary once, then add incentives or extra income separately.
- Track savings target and safe-to-spend balance.
- Compare this month, this week, last month, and the difference in the Month Graph.
- Track money to receive and money to pay back with expected dates.
- Export expenses as CSV.
- Test AdMob banner in Android debug builds.

## Borrow / Lend

Use `Menu > Borrow / Lend`.

- Choose `Money to receive` when someone owes you money.
- Choose `Money to pay back` when you borrowed money from someone.
- Add person name, amount, expected receive/payback date, and optional note.
- When the expected date is today, Pocket Sheet shows a reminder inside the app and can play a small sound.
- Tap `Mark paid` when the amount is settled.

## Salary Rule

```text
expense budget = salary + extra income - savings target
```

Salary is saved once for each selected month. Extra income can still be added later without changing the saved salary.

## How Friends Can Install

Direct APK link:

[Download Pocket Sheet APK](https://raw.githubusercontent.com/theaslam2004/Pocket-Sheet/main/releases/pocket-sheet-debug.apk)

1. Open the direct APK link above.
2. If GitHub shows "Sorry about that, but we can't show files that are this big", tap `View raw`.
3. Send the APK to the Android phone.
4. On the phone, tap the APK.
5. If Android blocks installation, enable `Install unknown apps` for the app used to open the APK, such as Chrome, Files, or WhatsApp.
6. Install and open `Pocket Sheet`.

This APK is for testing with friends. Before Play Store release, create a signed release build and complete Play Store review.

## Build From Source

Open the `android` folder in Android Studio and run a debug build. The Android wrapper loads the web UI into a native `WebView` and syncs `index.html`, `styles.css`, `app.js`, and `assets/` into Android assets during Gradle build.

## AdMob

- Debug Android builds use Google's AdMob test app ID and banner ad unit ID.
- Release Android builds use the Pocket Sheet AdMob App ID and banner unit configured in `android/app/build.gradle.kts`.
- If ads do not show on a test phone, disable Private DNS/ad blockers while testing.
