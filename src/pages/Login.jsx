import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { canOpen } from "../auth/access.js";
import { useToast } from "../components/Toast.jsx";
import { TextField } from "../components/FormField.jsx";
import Benefits from "../components/Benefits.jsx";

// Where to go after login: the page the visitor wanted, if their role can open it, else Home.
function destinationFor(user, from) {
  if (!from || !from.pathname || ["/login", "/register"].includes(from.pathname)) return "/";
  if (!canOpen(user.role, from.pathname)) return "/";
  return { pathname: from.pathname, search: from.search || "", hash: from.hash || "" };
}

export default function Login() {
  const { user, loading, login } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const from = location.state?.from;
  const needLogin = Boolean(location.state?.needLogin);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <div className="container py-5 text-center" role="status">
        <div className="spinner-border text-primary" />
        <span className="visually-hidden">Loading</span>
      </div>
    );
  }

  // Logged in (just now, or already): go where the visitor wanted.
  if (user) return <Navigate to={destinationFor(user, from)} replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      const me = await login(form.email.trim(), form.password);
      showToast(`Welcome back, ${me.name}`);
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h1 className="page-title mb-3">Log in</h1>

      {needLogin && (
        <div className="alert alert-warning" role="alert">
          Please log in to continue. It is free to browse, but you need an account for this.
        </div>
      )}

      <Benefits />

      <form className="ct-card p-3 p-md-4" onSubmit={onSubmit} noValidate>
        {message && (
          <div className="alert alert-danger" role="alert">
            {message}
          </div>
        )}

        <TextField
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          required
          value={form.email}
          onChange={onChange}
          error={errors.email}
          className="mb-3"
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={onChange}
          error={errors.password}
          className="mb-4"
        />

        <button type="submit" className="btn btn-primary w-100" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>

        <p className="text-center mt-3 mb-0">
          New to Cinitimes?{" "}
          <Link to="/register" className="fw-semibold d-inline-flex align-items-center" style={{ minHeight: 44 }}>
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
