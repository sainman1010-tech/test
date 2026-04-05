import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

interface UserData {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  balance: number;
  accountNumber: string;
  role: 'user' | 'admin';
  createdAt: any;
  // Verification fields
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  tcId?: string;
  phoneNumber?: string;
  isVerified?: boolean | string;
  dailySendUsed?: number;
  monthlySendUsed?: number;
  dailyDepositUsed?: number;
  monthlyDepositUsed?: number;
  dailyWithdrawUsed?: number;
  monthlyWithdrawUsed?: number;
  lastLimitResetDate?: string;
  verificationData?: {
    idFront?: string;
    idBack?: string;
    selfie?: string;
    selfieWithId?: string;
  };
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, personalData: any) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const generateAccountNumber = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  useEffect(() => {
    let unsubscribeSnapshot: () => void;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.uid);
        
        // Listen for real-time updates
        unsubscribeSnapshot = onSnapshot(userRef, (doc) => {
          if (doc.exists()) {
            setUserData(doc.data() as UserData);
          }
        });
      } else {
        setUserData(null);
        if (unsubscribeSnapshot) {
          unsubscribeSnapshot();
        }
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { signInWithEmailAndPassword } = await import('firebase/auth');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Error logging in", error);
      throw error;
    }
  };

  const register = async (email: string, password: string, personalData: any) => {
    const { createUserWithEmailAndPassword } = await import('firebase/auth');
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const currentUser = result.user;
      const userRef = doc(db, 'users', currentUser.uid);
      
      await setDoc(userRef, {
        uid: currentUser.uid,
        displayName: `${personalData.firstName} ${personalData.lastName}`,
        email: currentUser.email || '',
        photoURL: '',
        balance: 1000,
        accountNumber: generateAccountNumber(),
        role: currentUser.email === 'sadrazamm10@gmail.com' ? 'admin' : 'user',
        createdAt: serverTimestamp(),
        ...personalData,
        isVerified: false // New users are unverified by default
      });
    } catch (error) {
      console.error("Error registering", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
