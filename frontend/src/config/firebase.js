// Firebase Configuration
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCwta9HpISITkaE76FlcL7nqEFjLsmHwBs",
    authDomain: "homigo-f1c4b.firebaseapp.com",
    projectId: "homigo-f1c4b",
    storageBucket: "homigo-f1c4b.firebasestorage.app",
    messagingSenderId: "728552738786",
    appId: "1:728552738786:web:103a3f5df00a71f026f3bb",
    measurementId: "G-5Y1B9E6RWP"
};

// Validate Firebase env configuration and provide clear feedback in dev
const missingKeys = Object.entries(firebaseConfig)
    .filter(([_, value]) => !value || String(value).trim() === '')
    .map(([key]) => key);

if (missingKeys.length) {
    // eslint-disable-next-line no-console
    console.error(
        `Firebase configuration is missing these environment keys: ${missingKeys.join(', ')}. ` +
        `Add them to your .env file (prefixed with VITE_) and restart the dev server.`
    );
} else {
    // eslint-disable-next-line no-console
    console.log('✅ Firebase configuration loaded successfully!');
}

// Initialize Firebase safely (avoid "[DEFAULT] already exists" during HMR)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

export default app;
