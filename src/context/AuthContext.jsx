import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, sendEmailVerification, updateProfile, signOut,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const fail = (code) => Object.assign(new Error(code), { code });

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

  // Email + password. Students must have a verified email (admins are exempt
  // because their accounts are created by hand in the Firebase console).
  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
    const role = snap.exists() ? snap.data().role : null;
    if (role !== "admin" && !cred.user.emailVerified) {
      try { await sendEmailVerification(cred.user); } catch { /* rate-limited: ignore */ }
      await signOut(auth);
      throw fail("auth/email-not-verified");
    }
    return role;
  };

  // Google accounts come pre-verified. New Google users become students.
  const loginWithGoogle = async (allowCreate = true) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    const ref = doc(db, "users", cred.user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data().role;
    if (!allowCreate) {
      await signOut(auth);
      throw fail("auth/no-admin-profile");
    }
    await setDoc(ref, {
      name: cred.user.displayName || cred.user.email.split("@")[0],
      email: cred.user.email,
      role: "student",
      createdAt: serverTimestamp(),
    });
    return "student";
  };

  // Creates the account + profile, emails a verification link, then signs out
  // so the person has to prove the address is real before getting in.
  const signup = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, "users", cred.user.uid), {
      name, email, role: "student", createdAt: serverTimestamp(),
    });
    await sendEmailVerification(cred.user);
    await signOut(auth);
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
      value={{ user, profile, loading, profileIssue, login, loginWithGoogle, signup, createProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}