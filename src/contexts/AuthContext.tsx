import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc 
} from 'firebase/firestore';
import { auth, db } from '@/firebase';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'student' | 'admin';
  phone?: string;
  school?: string;
  grade?: string;
  bio?: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: SignupData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

interface SignupData {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  school?: string;
  grade?: string;
  bio?: string;
  avatar?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync auth state with Firestore profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const docRef = doc(db, 'users', firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              fullName: data.fullName || '',
              role: data.role || 'student',
              phone: data.phone,
              school: data.school,
              grade: data.grade,
              bio: data.bio,
              avatar: data.avatar,
            });
          } else {
            // Document doesn't exist, handle logout or sync
            console.error('User profile not found in Firestore');
            setUser(null);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Profile sync is handled by onAuthStateChanged
      return { success: true };
    } catch (error: any) {
      console.error('Login error:', error);
      let errorMessage = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errorMessage = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'حدث خطأ في الاتصال بالشبكة';
      }
      
      return { success: false, error: errorMessage };
    }
  }, []);

  const signup = useCallback(async (data: SignupData) => {
    try {
      // 1. Create standard Firebase User
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const firebaseUser = userCredential.user;

      // 2. Create profile document in Firestore
      const newUserProfile = {
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        role: 'student', // Default as per requirements
        phone: data.phone || null,
        school: data.school || null,
        grade: data.grade || null,
        bio: data.bio || null,
        avatar: data.avatar || null,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), newUserProfile);
      
      // Note: user state will be synced automatically via onAuthStateChanged
      return { success: true };
    } catch (error: any) {
      console.error('Signup error:', error);
      let errorMessage = 'حدث خطأ أثناء إنشاء الحساب';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'هذا البريد الإلكتروني مسجل بالفعل';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'كلمة المرور ضعيفة جداً';
      }
      
      return { success: false, error: errorMessage };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  const updateUser = useCallback(async (data: Partial<User>) => {
    if (!auth.currentUser) return;

    try {
      const docRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(docRef, data);
      
      // Update local state is handled by the doc refresh or manual re-fetch
      // For immediate response, update local state
      setUser(prev => prev ? { ...prev, ...data } : null);
    } catch (error) {
      console.error('Update profile error:', error);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
