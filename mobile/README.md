# NammaLocal Cross-Platform Architecture (Web / Android / iOS)

The codebase separates **platform-agnostic business logic** from **UI rendering** so Web, Android, and iOS share one source of truth.

## 1. Shared Core (`core/`)
- `core/platform.js` — Adapter registry (`configurePlatform`, `getPlatform`) for:
  - `baseUrl`: API origin (`""` on Web, `"https://your-api-domain.com"` on Android/iOS)
  - `storage`: `localStorage` on Web, `AsyncStorage` / `@capacitor/preferences` on Android & iOS
  - `fetchImpl`: `window.fetch` on Web or React Native `fetch`
  - `openExternalUrl`: Opens `upi://pay?...` and `https://wa.me/...` via `Linking.openURL` (RN) or native intents
- `core/apiClient.js` — Typed REST client (`createNammaLocalClient`) covering OTP, WhatsApp Signup, PIN login, order initiation, buyer handshake, and RBAC owner endpoints.
- `core/index.js` — Zero-DOM barrel export re-exporting `core/`, `i18n/`, `data/`, and `utils/`.

## 2. Using in React Native (Android & iOS)
```js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { configurePlatform, createNammaLocalClient, createTranslator } from './core/index.js';

configurePlatform({
  platform: 'android', // or 'ios'
  baseUrl: 'https://api.nammalocal.in',
  storage: AsyncStorage,
  openExternalUrl: (url) => Linking.openURL(url),
});

const api = createNammaLocalClient({ getToken: () => authToken });
const t = createTranslator('ta');
```

## 3. Packaging as Native Android / iOS App via Capacitor
`mobile/capacitor.config.json` is pre-configured for `in.nammalocal.app` with `upi://` and `https://wa.me/*` intent navigation:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios
npx cap sync
```
