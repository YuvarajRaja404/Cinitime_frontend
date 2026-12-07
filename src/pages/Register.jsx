import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { SelectField, TextField } from "../components/FormField.jsx";
import { CATEGORIES, CATEGORY_LABELS } from "../api/enums.js";

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }));

// "Tamil, English" -> ["Tamil", "English"]
const parseLanguages = (text) =>
  text
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);

export default function Register() {
  const { user, loading, register } = useAuth();
  const { showToast } = useToast();

  const [role, setRole] = useState("ACTOR");
  const [form, setForm] = useState({ name: "", email: "", password: "", city: "", category: "ACTOR", languages: "" });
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

  // After a successful sign-up the user is logged in and sent to Home.
  if (user) return <Navigate to="/" replace />;

  const isActor = role === "ACTOR";
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");

    const payload = {
      role,
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      city: form.city.trim(),
    };
    if (isActor) {
      payload.category = form.category;
      payload.languages = parseLanguages(form.languages);
    }

    try {
      const me = await register(payload);
      showToast(`Welcome to Cinitimes, ${me.name}`);
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h1 className="page-title mb-3">Create account</h1>

      <form className="ct-card p-3 p-md-4" onSubmit={onSubmit} noValidate>
        {message && (
          <div className="alert alert-danger" role="alert">
            {message}
          </div>
        )}

        <fieldset className="mb-3">
          <legend className="form-label fw-semibold fs-6">I am an</legend>
          <div className="btn-group w-100" role="group" aria-label="I am an">
            <input
              type="radio"
              className="btn-check"
              name="role"
              id="role-actor"
              value="ACTOR"
              checked={role === "ACTOR"}
              onChange={() => setRole("ACTOR")}
            />
            <label className="btn btn-outline-primary" htmlFor="role-actor">
              Actor
            </label>
            <input
              type="radio"
              className="btn-check"
              name="role"
              id="role-recruiter"
              value="RECRUITER"
              checked={role === "RECRUITER"}
              onChange={() => setRole("RECRUITER")}
            />
            <label className="btn btn-outline-primary" htmlFor="role-recruiter">
              Recruiter
            </label>
          </div>
          {errors.role && <div className="text-danger small mt-1">{errors.role}</div>}
        </fieldset>

        <TextField
          id="name"
          label={isActor ? "Full name" : "Company or full name"}
          type="text"
          autoComplete={isActor ? "name" : "organization"}
          required
          value={form.name}
          onChange={onChange}
          error={errors.name}
          className="mb-3"
        />
        <TextField
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          value={form.email}
          onChange={onChange}
          error={errors.email}
          className="mb-3"
        />

        <div className="row g-3 mb-3">
          <TextField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={form.password}
            onChange={onChange}
            error={errors.password}
            hint="At least 6 characters"
            className="col-12 col-md-6"
          />
          <TextField
            id="city"
            label="City"
            type="text"
            autoComplete="address-level2"
            required
            value={form.city}
            onChange={onChange}
            error={errors.city}
            className="col-12 col-md-6"
          />
        </div>

        {isActor && (
          <div className="row g-3 mb-3">
            <SelectField
              id="category"
              label="Category"
              options={CATEGORY_OPTIONS}
              value={form.category}
              onChange={onChange}
              error={errors.category}
              className="col-12 col-md-6"
            />
            <TextField
              id="languages"
              label="Languages"
              type="text"
              placeholder="Tamil, English"
              value={form.languages}
              onChange={onChange}
              error={errors.languages}
              hint="Separate with commas"
              className="col-12 col-md-6"
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>

        <p className="text-center mt-3 mb-0">
          Already have an account?{" "}
          <Link to="/login" className="fw-semibold d-inline-flex align-items-center" style={{ minHeight: 44 }}>
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
