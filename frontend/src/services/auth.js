// Firebase Authentication Service
import {
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    updateProfile,
    onAuthStateChanged as firebaseOnAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';

// Sign in with Google
export const signInWithGoogle = async () => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error) {
        console.error('Google sign-in error:', error);
        if (error.code === 'auth/configuration-not-found') {
            throw new Error('Google sign-in is not configured. Enable Google provider and authorize your domain in Firebase Auth.');
        } else if (error.code === 'auth/operation-not-allowed') {
            throw new Error('Google sign-in is disabled. Enable the Google provider in Firebase Auth settings.');
        } else if (error.code === 'auth/unauthorized-domain') {
            throw new Error('This domain is not authorized. Add localhost and your site domain under Authorized domains in Firebase Auth.');
        }
        throw new Error(error.message || 'Failed to sign in with Google');
    }
};

// Login with email and password
export const loginWithEmail = async (email, password) => {
    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result.user;
    } catch (error) {
        console.error('Email login error:', error);
        if (error.code === 'auth/user-not-found') {
            throw new Error('No account found with this email');
        } else if (error.code === 'auth/wrong-password') {
            throw new Error('Incorrect password');
        } else if (error.code === 'auth/invalid-email') {
            throw new Error('Invalid email address');
        } else if (error.code === 'auth/configuration-not-found') {
            throw new Error('Email/password sign-in is not configured. Enable Email/Password under Firebase Auth sign-in methods.');
        } else if (error.code === 'auth/operation-not-allowed') {
            throw new Error('Email/password sign-in is disabled. Enable it in Firebase Auth.');
        }
        throw new Error(error.message || 'Failed to login');
    }
};

// Register with email and password
export const registerWithEmail = async (email, password, displayName) => {
    try {
        const result = await createUserWithEmailAndPassword(auth, email, password);

        // Update user profile with display name
        if (displayName) {
            await updateProfile(result.user, {
                displayName: displayName,
                photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}`
            });
        }

        return result.user;
    } catch (error) {
        console.error('Registration error:', error);
        if (error.code === 'auth/email-already-in-use') {
            throw new Error('An account with this email already exists');
        } else if (error.code === 'auth/weak-password') {
            throw new Error('Password should be at least 6 characters');
        } else if (error.code === 'auth/invalid-email') {
            throw new Error('Invalid email address');
        }
        throw new Error(error.message || 'Failed to register');
    }
};

// Logout
export const logout = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error('Logout error:', error);
        throw new Error('Failed to logout');
    }
};

// Auth state observer
export const onAuthStateChanged = (callback) => {
    return firebaseOnAuthStateChanged(auth, callback);
};

// Get current user
export const getCurrentUser = () => {
    return auth.currentUser;
};
