import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginWithEmail, registerWithEmail, logout as authLogout, onAuthStateChanged, signInWithGoogle } from '../services/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Subscribe to Firebase auth state changes
        const unsubscribe = onAuthStateChanged((firebaseUser) => {
            if (firebaseUser) {
                // User is signed in
                setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
                    photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`
                });
            } else {
                // User is signed out
                setUser(null);
            }
            setLoading(false);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    const login = async (email, password) => {
        const firebaseUser = await loginWithEmail(email, password);
        // User state will be updated by onAuthStateChanged listener
        return firebaseUser;
    };

    const loginWithGooglePopup = async () => {
        const firebaseUser = await signInWithGoogle();
        // User state will be updated by onAuthStateChanged listener
        return firebaseUser;
    };

    const register = async (email, password, name) => {
        const firebaseUser = await registerWithEmail(email, password, name);
        // User state will be updated by onAuthStateChanged listener
        return firebaseUser;
    };

    const logout = async () => {
        await authLogout();
        // User state will be updated by onAuthStateChanged listener
    };

    const getIdToken = async () => {
        const { auth } = await import('../config/firebase');
        const currentUser = auth.currentUser;
        if (currentUser) {
            return await currentUser.getIdToken();
        }
        throw new Error('No user logged in');
    };

    const value = {
        user,
        login,
        loginWithGoogle: loginWithGooglePopup,
        register,
        logout,
        getIdToken,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
