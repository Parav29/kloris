# Kloris Mobile (Expo)

A React Native app that mirrors the Kloris web frontend: pick or shoot a photo
of a potato leaf and send it to your live Render API for classification.

This uses **Expo** instead of the bare React Native CLI, so there's no
Android Studio / SDK / emulator setup required — you test on your own phone
using the Expo Go app.

## 1. Drop this folder into your repo

Put this `mobile-app/` folder at the root of `kloris/` (alongside `api/` and
`frontend/`).

## 2. Install dependencies

```bash
cd mobile-app
npm install
```

## 3. Point it at your live API

```bash
cp .env.example .env
```

Open `.env` and set `EXPO_PUBLIC_API_URL` to your deployed Render API's
`/predict` endpoint, e.g.:

```
EXPO_PUBLIC_API_URL=https://kloris-api.onrender.com/predict
```

(This is whatever service URL Render gave your `api/` service from
`render.yaml` — check your Render dashboard for the exact hostname, since
Render sometimes appends a random suffix if the name was taken.)

> Note: Expo only inlines env vars prefixed `EXPO_PUBLIC_` automatically, and
> only picks up changes to `.env` on a fresh `npx expo start` (restart the
> dev server after editing it).

## 4. Run it

Install Expo Go on your phone (App Store / Play Store), then:

```bash
npx expo start
```

Scan the QR code that appears in the terminal with:
- **iOS**: the Camera app
- **Android**: the Expo Go app's built-in scanner

The app will load on your phone over your local Wi-Fi. Make sure your phone
and computer are on the same network.

## 5. Test it

Tap **Choose from Gallery** or **Take Photo**, pick a leaf image, and you
should see the predicted class and confidence appear — same as the web app.

Since the Render free tier spins down after inactivity, the very first
request after a while can take 30-60s to wake the service back up; the app
will show an alert if it times out, just try again.

## Optional: build a real Android/iOS binary later

Once this is working in Expo Go, you can produce an installable `.apk`/`.aab`
or `.ipa` with [EAS Build](https://docs.expo.dev/build/introduction/)
(`npx eas build -p android`) without ever touching Android Studio. Ask if you
want help setting that up.
