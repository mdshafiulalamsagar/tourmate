import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Firebase configuration loaded from environment variables.
// Values are prefixed with VITE_ so Vite exposes them to the client.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize the Firebase application once and reuse the instance.
export const firebaseApp: FirebaseApp = initializeApp(firebaseConfig);

// Authentication instance used for Google sign-in and session state.
export const auth: Auth = getAuth(firebaseApp);

// Firestore instance used for real-time room, budget, itinerary, and notice data.
export const db: Firestore = getFirestore(firebaseApp);