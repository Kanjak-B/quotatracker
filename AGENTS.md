Android app built with Expo (SDK 58) / React Native, managed with npm.

## Expo docs

Expo APIs change between SDKs; don't trust memory. Check the versioned docs (`https://docs.expo.dev/versions/v58.0.0/`) or `https://docs.expo.dev/llms.txt` before using an Expo or React Native API.

## Commands

```bash
npx expo install <package>  # always use instead of npm install: picks SDK-compatible versions
npx expo start              # dev server
npx expo-doctor             # diagnose dependency/config issues
```

## Native

- `android/` and `ios/` are generated (Continuous Native Generation): never edit them by hand. Configure native behavior via `app.json` and config plugins.
- Expo Go only includes bundled native modules. Anything with custom native code requires a development build.
