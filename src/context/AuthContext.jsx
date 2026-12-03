import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";


const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // authentication: who you are
  const [profile, setProfile] = useState(null); // users/{uid}: your role
  const [loading, setLoading] = useState(true); // only for the first auth check
  const [profileIssue, setProfileIssue] = useState("");

  useEffect(() => {
    let unsubProfile = () => {};
    let timer;

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      unsubProfile();
      clearTimeout(timer);
      setUser(u);
      setProfile(null);
      setProfileIssue("");
      setLoading(false);
      if (!u) return;

      // If the profile doc doesn't show up (e.g. mid-signup it's normal for a moment), flag it after 4s
      timer = setTimeout(() => setProfileIssue("Your profile document was not found."), 4000);

      unsubProfile = onSnapshot(
        doc(db, "users", u.uid),
        (snap) => {
          if (snap.exists()) {
            clearTimeout(timer);
            setProfileIssue("");
            setProfile({ id: snap.id, ...snap.data() });
          }
        },
        (err) => {
          clearTimeout(timer);
          console.error("Profile read failed:", err);
          setProfileIssue(
            err.code === "permission-denied"
              ? "Firestore rules blocked reading your profile. Publish firestore.rules."
              : `Could not reach Firestore (${err.code}). Is the database created?`
          );
        }
      );
    });

    return () => { unsubAuth(); unsubProfile(); clearTimeout(timer); };
  }, []);

    const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
    return snap.exists() ? snap.data().role : null;
  };

  const signup = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", cred.user.uid), {
      name, email, role: "student", createdAt: serverTimestamp(),
    });
  };

  // Recovery: signed in but no users/{uid} doc -> create a student profile
  const createProfile = () => {
    const u = auth.currentUser;
    return setDoc(doc(db, "users", u.uid), {
      name: u.displayName || u.email.split("@")[0],
      email: u.email,
      role: "student",
      createdAt: serverTimestamp(),
    });
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, profileIssue, login, signup, createProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}