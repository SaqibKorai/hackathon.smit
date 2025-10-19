import React, { useState, useEffect, useReducer } from 'react';
import { LogIn, UserPlus, Upload, FileText, Loader, ArrowLeft, LogOut, X } from 'lucide-react';

/* --- Inline Styles --- */
const styles = {
  body: { fontFamily: "'Inter', sans-serif", backgroundColor: "#f5f5f5", margin: 0, padding: 0, minHeight: "100vh" },
  header: { backgroundColor: "#fff", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", position: "sticky", top: 0, zIndex: 30 },
  logo: { display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" },
  buttonPrimary: { backgroundColor: "#10b981", color: "white", border: "none", padding: "0.5rem 1rem", borderRadius: "0.5rem", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" },
  buttonSecondary: { backgroundColor: "#fff", color: "#10b981", border: "2px solid #10b981", padding: "0.5rem 1rem", borderRadius: "0.5rem", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" },
  main: { padding: "2rem", maxWidth: "1200px", margin: "0 auto" },
  card: { backgroundColor: "#fff", borderRadius: "1rem", boxShadow: "0 4px 16px rgba(0,0,0,0.08)", padding: "1.5rem", marginBottom: "1rem" },
  input: { width: "100%", padding: "0.75rem", marginBottom: "1rem", borderRadius: "0.5rem", border: "1px solid #ccc", fontSize: "1rem" },
  toast: { position: "fixed", top: "1rem", right: "1rem", padding: "1rem 1.5rem", borderRadius: "0.5rem", color: "white", display: "flex", alignItems: "center", gap: "0.5rem", zIndex: 50, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" },
  toastSuccess: { backgroundColor: "#10b981" },
  toastError: { backgroundColor: "#ef4444" },
  loaderOverlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.1)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 40 },
  loaderBox: { backgroundColor: "#fff", padding: "2rem", borderRadius: "1rem", display: "flex", alignItems: "center", gap: "1rem", boxShadow: "0 8px 24px rgba(0,0,0,0.15)" },
};

/* --- Initial State & Reducer --- */
const initialState = {
  user: null,
  page: "login",
  reports: [],
  selectedReport: null,
  message: { type: null, text: null },
  loading: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING": return { ...state, loading: action.payload };
    case "SET_MESSAGE": return { ...state, message: action.payload };
    case "CLEAR_MESSAGE": return { ...state, message: { type: null, text: null } };
    case "SET_USER": return { ...state, user: action.payload };
    case "SET_PAGE": return { ...state, page: action.payload, selectedReport: null, message: { type: null, text: null } };
    case "SET_REPORTS": return { ...state, reports: action.payload };
    case "LOGOUT": return { ...initialState, page: "login" };
    default: return state;
  }
}

/* --- Toast Component --- */
const Toast = ({ message, clearMessage }) => {
  if (!message.text) return null;
  const styleMap = { success: styles.toastSuccess, error: styles.toastError };
  return (
    <div style={{ ...styles.toast, ...styleMap[message.type || "info"] }}>
      <span>{message.text}</span>
      <button onClick={clearMessage} style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", color: "white" }}><X /></button>
    </div>
  );
};

/* --- Auth Form --- */
const AuthForm = ({ dispatch, page }) => {
  const isLogin = page === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    dispatch({ type: "SET_LOADING", payload: true });

    try {
      const endpoint = isLogin ? "login" : "register";
      const res = await fetch(`http://localhost:4000/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      dispatch({ type: "SET_MESSAGE", payload: { type: data.success ? "success" : "error", text: data.message } });
      if (data.success) {
        if (isLogin) dispatch({ type: "SET_USER", payload: { name: name || "HealthMate User" }, });
        dispatch({ type: "SET_PAGE", payload: isLogin ? "dashboard" : "login" });
      }
    } catch (err) {
      dispatch({ type: "SET_MESSAGE", payload: { type: "error", text: err.message } });
    } finally {
      setIsSubmitting(false);
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "2rem auto", padding: "2rem", backgroundColor: "white", borderRadius: "1rem", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}>
      <h2 style={{ textAlign: "center", fontSize: "1.8rem", marginBottom: "1.5rem" }}>{isLogin ? "Sign In to HealthMate" : "Create Your HealthMate Account"}</h2>
      <form onSubmit={handleSubmit}>
        {!isLogin && <input style={styles.input} placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />}
        <input style={styles.input} placeholder="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input style={styles.input} placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" style={styles.buttonPrimary} disabled={isSubmitting}>
          {isSubmitting ? "Processing..." : isLogin ? "Sign In" : "Register"}
        </button>
      </form>
      <p style={{ textAlign: "center", marginTop: "1rem" }}>
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        <button onClick={() => dispatch({ type: "SET_PAGE", payload: isLogin ? "register" : "login" })} style={{ color: "#10b981", fontWeight: 600, border: "none", background: "transparent", cursor: "pointer" }}>
          {isLogin ? "Register Now" : "Sign In"}
        </button>
      </p>
    </div>
  );
};

/* --- Dashboard --- */
const Dashboard = ({ user, dispatch }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchReports = async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const res = await fetch("http://localhost:4000/api/reports/all", { method: "GET", credentials: "include" });
      const data = await res.json();
      if (data.success) dispatch({ type: "SET_REPORTS", payload: data.reports });
      else dispatch({ type: "SET_MESSAGE", payload: { type: "error", text: data.message } });
    } catch (err) {
      dispatch({ type: "SET_MESSAGE", payload: { type: "error", text: err.message } });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    dispatch({ type: "SET_LOADING", payload: true });

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:4000/api/reports/upload", { method: "POST", body: formData, credentials: "include" });
      const data = await res.json();
      dispatch({ type: "SET_MESSAGE", payload: { type: data.success ? "success" : "error", text: data.message } });
      if (data.success) fetchReports();
    } catch (err) {
      dispatch({ type: "SET_MESSAGE", payload: { type: "error", text: err.message } });
    } finally {
      setUploading(false);
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <div style={{ margin: "1rem 0" }}>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button onClick={handleUpload} style={styles.buttonPrimary} disabled={uploading}>{uploading ? "Uploading..." : "Upload Report"}</button>
      </div>
      <h3>Your Reports</h3>
      {dispatch.reports?.length === 0 && <p>No reports yet.</p>}
      {dispatch.reports?.map((r) => (
        <div key={r._id} style={styles.card}>
          <p><strong>Summary:</strong> {r.summary || "N/A"}</p>
          <p><strong>File URL:</strong> <a href={r.fileUrl} target="_blank">{r.fileUrl}</a></p>
          <p><strong>Questions:</strong> {r.questions.join(", ") || "None"}</p>
          <p><strong>Suggestions:</strong> {r.suggestions.join(", ") || "None"}</p>
        </div>
      ))}
    </div>
  );
};

/* --- Main App --- */
export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { page, message, loading, user, reports } = state;

  const handleLogout = async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const res = await fetch("http://localhost:4000/api/auth/logout", { method: "POST", credentials: "include" });
      const data = await res.json();
      dispatch({ type: "SET_MESSAGE", payload: { type: data.success ? "success" : "error", text: data.message } });
      if (data.success) dispatch({ type: "LOGOUT" });
    } catch (err) {
      dispatch({ type: "SET_MESSAGE", payload: { type: "error", text: err.message } });
    } finally { dispatch({ type: "SET_LOADING", payload: false }); }
  };

  return (
    <div style={styles.body}>
      <Toast message={message} clearMessage={() => dispatch({ type: "CLEAR_MESSAGE" })} />
      <header style={styles.header}>
        <div style={styles.logo} onClick={() => dispatch({ type: "SET_PAGE", payload: user ? "dashboard" : "login" })}>
          <img src="https://placehold.co/40x40/059669/ffffff/svg?text=HM" alt="Logo" style={{ borderRadius: "50%" }} />
          <span style={{ fontWeight: "700", fontSize: "1.5rem", color: "#059669" }}>HealthMate AI</span>
        </div>
        {user ? <button style={styles.buttonPrimary} onClick={handleLogout} disabled={loading}><LogOut /> Logout</button> :
          <div style={{ display: "flex", gap: "1rem" }}>
            <button style={styles.buttonSecondary} onClick={() => dispatch({ type: "SET_PAGE", payload: "login" })}><LogIn /> Sign In</button>
            <button style={styles.buttonPrimary} onClick={() => dispatch({ type: "SET_PAGE", payload: "register" })}><UserPlus /> Register</button>
          </div>}
      </header>

      <main style={styles.main}>
        {page === "login" || page === "register" ? <AuthForm dispatch={dispatch} page={page} /> :
          <Dashboard user={user} dispatch={dispatch} />}
      </main>

      {loading && (
        <div style={styles.loaderOverlay}>
          <div style={styles.loaderBox}><Loader className="animate-spin" /><span>Loading...</span></div>
        </div>
      )}
    </div>
  );
}
