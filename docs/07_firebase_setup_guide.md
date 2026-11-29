# Firebase Setup and Deployment Guide

## 1. Overview
This project uses Firebase (Cloud Firestore, Authentication, and Hosting) to support real-time student tracking, teacher administrative controls, and cross-device progress synchronization. It includes an offline-first architecture powered by IndexedDB.

## 2. Setting Up a Firebase Project
1. Navigate to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and name it (e.g., `ux-ui-odyssey-game`).
3. Enable **Cloud Firestore** in test or production mode:
   - Select your preferred region (e.g., `us-central1` or `europe-west1`).
4. Enable **Firebase Authentication**:
   - Enable **Anonymous Authentication** (used to establish secure student session tokens bound to access codes).
   - Enable **Email/Password Authentication** for teacher administrative logins.
5. In **Project Settings**, register a Web App and copy your config values.

## 3. Environment Variables
Create a file named `.env` in the root folder with your credentials:

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-app.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-app.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

> [!NOTE]
> If these variables are not supplied or network connectivity is absent, the game automatically operates in **Standalone Offline Mode** using local IndexedDB storage, so development and gameplay are never blocked.

## 4. Deploying Firestore Security Rules
Deploy the included `firestore.rules`:
```bash
npx firebase-tools deploy --only firestore:rules
```

