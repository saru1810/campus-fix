import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


const ERRORS = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-not-verified": "Verify your email first. We just sent you a fresh link, so check your inbox and spam.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Your browser blocked the Google popup. Allow popups and try again.",
  "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  "auth/no-admin-profile": "No staff profile exists for this Google account.",
};

const input =
  "w-full text-sm px-3.5 py-3 rounded-xl border border-gray-300 bg-gray-50 placeholder:text-gray-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-400 outline-none transition";

const STAGES = ["New", "Viewed", "Pending", "Resolved"];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/>
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 010-9.4l-7.9-6.1a24 24 0 000 21.6l7.9-6.1z"/>
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>
    </svg>
  );
}

export default function Login() {
  const { user, login, loginWithGoogle, signup, logout } = useAuth();
  const [portal, setPortal] = useState("student"); // "student" | "admin"
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);

  if (user && !busy && !blocked) return <Navigate to="/" replace />;

  const isAdmin = portal === "admin";
  const isSignup = mode === "signup" && !isAdmin;

  function switchPortal(p) { setPortal(p); setMode("signin"); setError(""); setNotice(""); }

  // Portal / role mismatch -> sign out and explain
  async function enforcePortal(role) {
    if (isAdmin && role !== "admin") {
      setBlocked(true); await logout();
      setError("This account does not have admin access. Use the Student login.");
    } else if (!isAdmin && role === "admin") {
      setBlocked(true); await logout();
      setError("This is a staff account. Use the Campus Staff / Admin login.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setNotice(""); setBlocked(false);

    const v = checkEmail(email, isSignup);
    if (!v.ok) return setError(v.message);
    if (isSignup && password.length < 8) return setError("Use at least 8 characters for your password.");

    setBusy(true);
    try {
      if (isSignup) {
        await signup(name.trim(), v.email, password);
        setMode("signin");
        setPassword("");
        setNotice(`Verification link sent to ${v.email}. Open it, then sign in.`);
      } else {
        await enforcePortal(await login(v.email, password));
      }
    } catch (err) {
      setError(ERRORS[err.code] || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(""); setNotice(""); setBlocked(false); setBusy(true);
    try {
      await enforcePortal(await loginWithGoogle(!isAdmin));
    } catch (err) {
      setError(ERRORS[err.code] || "Google sign-in failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden border border-gray-200 shadow-2xl shadow-black/40 grid grid-cols-1 md:grid-cols-5 login-card">
        {/* Brand panel */}
        <div className="hidden md:flex md:col-span-2 p-8 flex-col justify-between relative overflow-hidden login-brand">
          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-8">
              <div className="w-10 h-10 rounded-xl bg-sky-400/15 border border-sky-300/30 flex items-center justify-center text-sky-300 glow-ring">
                <i className="fa-solid fa-wrench" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">CampusFix</span>
            </div>
            <h2 className="text-2xl font-bold leading-snug mb-2 text-white">
              {isAdmin ? "Facilities Operations Portal" : "Broken? Report it. Watch it get fixed."}
            </h2>
            <p className="text-xs text-slate-300/80 leading-relaxed">
              {isAdmin ? "Authorized campus staff only." : "Every repair request follows a live pipeline from first report to resolution."}
            </p>
          </div>

          {/* Live ticket mock with animated pipeline */}
          <div className="relative z-10 mt-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-4">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
              <span>#CF-A91X2</span><span className="text-emerald-300">● LIVE</span>
            </div>
            <div className="text-sm font-semibold text-white">Projector flickering</div>
            <div className="text-[11px] text-slate-400 mb-4">Block B · 2nd Floor · 204</div>
            <div className="flex items-center">
              {STAGES.map((s, i) => (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1">
                    <div className="pipe-node w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ animationDelay: `${i * 1.2}s` }}>
                      {i + 1}
                    </div>
                    <span className="text-[9px] text-slate-400">{s}</span>
                  </div>
                  {i < STAGES.length - 1 && <div className="flex-1 h-px bg-white/15 mx-1 mb-4" />}
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 text-[11px] text-slate-400 mt-6">University Facilities</div>
        </div>

        {/* Form panel */}
        <div className="md:col-span-3 p-6 sm:p-9 flex flex-col justify-center bg-white">
          <div className="bg-gray-100 p-1 rounded-xl flex text-xs mb-6 border border-gray-200">
            {[["student", "fa-graduation-cap", "Student"], ["admin", "fa-user-gear", "Campus Staff / Admin"]].map(([key, icon, label]) => (
              <button
                key={key} type="button" onClick={() => switchPortal(key)}
                className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  portal === key ? "bg-sky-400/15 text-sky-200 font-semibold ring-1 ring-sky-400/40" : "text-gray-500 font-medium hover:text-gray-800"}`}
              >
                <i className={`fa-solid ${icon}`} /> {label}
              </button>
            ))}
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            {isAdmin ? "Staff sign in" : isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-xs text-gray-500 mt-1 mb-5">
            {isAdmin ? "Use your facilities staff credentials." : isSignup ? "Use a real email. We'll send a verification link." : "Sign in to track your reports."}
          </p>

          <button
            type="button" onClick={handleGoogle} disabled={busy}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl border border-gray-300 bg-gray-50 hover:bg-gray-100 disabled:opacity-60 text-sm font-semibold text-gray-800 transition"
          >
            <GoogleIcon /> Continue with Google
          </button>

          <div className="flex items-center gap-3 my-4 text-[11px] text-gray-400">
            <span className="flex-1 h-px bg-gray-200" /> or with email <span className="flex-1 h-px bg-gray-200" />
          </div>

          <form className="space-y-3.5" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input className={input} required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" autoComplete="name" />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{isAdmin ? "Admin Email" : "Email"}</label>
              <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isAdmin ? "staff@university.edu" : "you@university.edu"} autoComplete="email" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
              <input className={input} type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isSignup ? "new-password" : "current-password"} />
            </div>
            {error && <p className="text-xs text-red-600 flex gap-1.5"><i className="fa-solid fa-circle-exclamation mt-0.5" />{error}</p>}
            {notice && <p className="text-xs text-emerald-700 flex gap-1.5"><i className="fa-solid fa-envelope-circle-check mt-0.5" />{notice}</p>}
            <button disabled={busy} className="w-full bg-blue-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition">
              {busy ? "Please wait…" : isAdmin ? "Login to Admin Portal" : isSignup ? "Create Account" : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-gray-500">
            {isAdmin ? (
              <>Not staff? <button type="button" onClick={() => switchPortal("student")} className="text-blue-600 font-semibold hover:underline">Go to Student login</button></>
            ) : isSignup ? (
              <>Already have an account? <button type="button" onClick={() => { setMode("signin"); setError(""); setNotice(""); }} className="text-blue-600 font-semibold hover:underline">Sign in</button></>
            ) : (
              <>New to CampusFix? <button type="button" onClick={() => { setMode("signup"); setError(""); setNotice(""); }} className="text-blue-600 font-semibold hover:underline">Create an account</button></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}