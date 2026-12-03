import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ERRORS = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
};

const input =
  "w-full text-sm px-3.5 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none";

export default function Login() {
  const { user, login, signup, logout } = useAuth();
  const [portal, setPortal] = useState("student"); // "student" | "admin"
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);

  if (user && !busy && !blocked) return <Navigate to="/" replace />;

  const isAdmin = portal === "admin";
  const isSignup = mode === "signup" && !isAdmin;

  function switchPortal(p) {
    setPortal(p);
    setMode("signin");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBlocked(false);
    setBusy(true);
    try {
      if (isSignup) {
        await signup(name.trim(), email, password);
      } else {
        const role = await login(email, password);
        if (isAdmin && role !== "admin") {
          setBlocked(true);
          await logout();
          setError("This account does not have admin access. Use the Student login.");
        } else if (!isAdmin && role === "admin") {
          setBlocked(true);
          await logout();
          setError("This is a staff account. Use the Campus Staff / Admin login.");
        }
      }
    } catch (err) {
      setError(ERRORS[err.code] || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const points = isAdmin
    ? ["Review every campus report in one place", "Advance status and message students", "Live dashboard and status breakdown"]
    : ["Report issues with a photo and location", "Track status in real time", "Get notified when it changes"];

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden grid grid-cols-1 md:grid-cols-5">
        {/* Brand panel (hidden on phones to keep the page short) */}
        <div
          className={`hidden md:flex md:col-span-2 p-8 text-white flex-col justify-between ${
            isAdmin ? "bg-gradient-to-br from-slate-800 to-slate-900" : "bg-gradient-to-br from-blue-700 to-indigo-800"
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <i className="fa-solid fa-wrench" />
              </div>
              <span className="font-bold text-lg tracking-tight">CampusFix</span>
            </div>
            <h2 className="text-xl font-bold leading-snug mb-2">
              {isAdmin ? "Facilities Operations Portal" : "Campus maintenance, made simple."}
            </h2>
            <p className="text-xs text-blue-100/80 leading-relaxed mb-5">
              {isAdmin ? "Authorized campus staff only." : "Report repairs and follow them to resolution."}
            </p>
            <ul className="space-y-2.5 text-xs text-blue-50">
              {points.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <i className="fa-solid fa-circle-check text-teal-300 mt-0.5" /> <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-[11px] text-blue-200/70">University Facilities</div>
        </div>

        {/* Form panel */}
        <div className="md:col-span-3 p-6 sm:p-8 flex flex-col justify-center">
          <div className="bg-gray-100 p-1 rounded-xl flex text-xs mb-5">
            <button
              type="button" onClick={() => switchPortal("student")}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                !isAdmin ? "bg-white text-gray-900 font-semibold shadow-xs" : "text-gray-600 font-medium hover:text-gray-900"
              }`}
            >
              <i className="fa-solid fa-graduation-cap text-blue-600" /> Student
            </button>
            <button
              type="button" onClick={() => switchPortal("admin")}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                isAdmin ? "bg-white text-gray-900 font-semibold shadow-xs" : "text-gray-600 font-medium hover:text-gray-900"
              }`}
            >
              <i className="fa-solid fa-user-gear" /> Campus Staff / Admin
            </button>
          </div>

          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            {isAdmin ? "Staff sign in" : isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5 mb-5">
            {isAdmin ? "Use your facilities staff credentials." : isSignup ? "Use your university email." : "Sign in to track your reports."}
          </p>

          <form className="space-y-3.5" onSubmit={handleSubmit}>
            {isSignup && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input className={input} required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{isAdmin ? "Admin Email" : "University Email"}</label>
              <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isAdmin ? "staff@university.edu" : "you@university.edu"} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
              <input className={input} type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              disabled={busy}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition shadow-xs"
            >
              {busy ? "Please wait…" : isAdmin ? "Login to Admin Portal" : isSignup ? "Create Account" : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-gray-500">
            {isAdmin ? (
              <>Not staff?{" "}
                <button type="button" onClick={() => switchPortal("student")} className="text-blue-600 font-semibold hover:underline">Go to Student login</button>
              </>
            ) : isSignup ? (
              <>Already have an account?{" "}
                <button type="button" onClick={() => { setMode("signin"); setError(""); }} className="text-blue-600 font-semibold hover:underline">Sign in</button>
              </>
            ) : (
              <>New to CampusFix?{" "}
                <button type="button" onClick={() => { setMode("signup"); setError(""); }} className="text-blue-600 font-semibold hover:underline">Create an account</button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}