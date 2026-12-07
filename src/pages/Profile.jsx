import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { getMyActor, updateMyActor } from "../api/actors.js";
import { listMyApplications } from "../api/requirements.js";
import { CATEGORIES, CATEGORY_LABELS } from "../api/enums.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { SelectField, TextArea, TextField } from "../components/FormField.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
import { ApplicationStatusBadge } from "../components/Badges.jsx";
import { VerifiedBadge } from "../components/Cards.jsx";
import { DataState, EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States.jsx";
import { formatDate, titleCase } from "../utils/format.js";

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }));
const parseLanguages = (text) => text.split(",").map((l) => l.trim()).filter(Boolean);

function toForm(a) {
  return {
    name: a.name || "",
    city: a.city || "",
    category: a.category || "ACTOR",
    languages: (a.languages || []).join(", "),
    age: a.age ?? "",
    bio: a.bio || "",
    photoUrl: a.photoUrl || "",
  };
}

export default function Profile() {
  const { refresh } = useAuth();
  const { showToast } = useToast();
  const me = useFetch(getMyActor, []);
  const apps = useFetch(listMyApplications, []);

  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Fill the form once, when the profile first arrives.
  useEffect(() => {
    if (me.data && !form) setForm(toForm(me.data));
  }, [me.data, form]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");
    const age = Number(form.age);
    if (form.age === "" || !Number.isInteger(age) || age < 1 || age > 100) {
      setErrors({ age: "Enter an age between 1 and 100." });
      return;
    }
    setBusy(true);
    try {
      const saved = await updateMyActor({
        name: form.name.trim(),
        city: form.city.trim(),
        category: form.category,
        languages: parseLanguages(form.languages),
        age,
        bio: form.bio.trim(),
        photoUrl: form.photoUrl,
      });
      setForm(toForm(saved));
      me.reload();
      refresh().catch(() => {});
      showToast("Profile saved");
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
    } finally {
      setBusy(false);
    }
  };

  if (me.error) {
    return (
      <div className="container">
        <ErrorBlock error={me.error} onRetry={me.reload} />
      </div>
    );
  }
  if (!me.data || !form) {
    return (
      <div className="container">
        <LoadingBlock label="Loading your profile" />
      </div>
    );
  }

  const a = me.data;

  return (
    <div className="container">
      <h1 className="page-title mb-3">My profile</h1>

      <div className="row g-4">
        {/* Summary card */}
        <div className="col-12 col-md-5 col-lg-4">
          <div className="ct-card">
            <div className="ratio" style={{ "--bs-aspect-ratio": "100%" }}>
              <img className="ct-poster img-fluid" src={form.photoUrl || a.photoUrl} alt={a.name} loading="lazy" />
            </div>
            <div className="p-3">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h2 className="h5 fw-bold mb-0">{a.name}</h2>
                {a.verified ? <VerifiedBadge /> : <span className="badge text-bg-secondary">Not verified</span>}
              </div>
              <ul className="list-unstyled mb-3 text-secondary">
                <li>{CATEGORY_LABELS[a.category] || a.category}</li>
                <li>{a.city}</li>
                <li>
                  Plan: <strong className="text-body">{titleCase(a.plan)}</strong>
                </li>
              </ul>
              <Link to="/plans" className="btn btn-outline-primary w-100">
                Plans and payment
              </Link>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div className="col-12 col-md-7 col-lg-8">
          <form className="ct-card p-3 p-md-4" onSubmit={onSubmit} noValidate>
            <h2 className="h5 fw-bold mb-3">Edit profile</h2>
            {message && (
              <div className="alert alert-danger" role="alert">
                {message}
              </div>
            )}
            <div className="row g-3">
              <ImageUpload
                label="Profile photo"
                value={form.photoUrl}
                onChange={(url) => {
                  setForm((f) => ({ ...f, photoUrl: url }));
                  showToast("Photo added. Click Save profile to keep it.");
                }}
                error={errors.photoUrl}
                hint="JPG, PNG or WebP. Use a clear, front-facing photo. It is saved when you click Save profile."
                removable={false}
                showPreview={false}
                className="col-12"
              />
              <TextField id="name" label="Full name" type="text" autoComplete="name" required value={form.name} onChange={onChange} error={errors.name} className="col-12 col-md-6" />
              <TextField id="city" label="City" type="text" autoComplete="address-level2" required value={form.city} onChange={onChange} error={errors.city} className="col-12 col-md-6" />
              <SelectField id="category" label="Category" options={CATEGORY_OPTIONS} value={form.category} onChange={onChange} error={errors.category} className="col-12 col-md-6" />
              <TextField
                id="age"
                label="Age"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={form.age}
                onChange={onChange}
                error={errors.age}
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
                className="col-12"
              />
              <TextArea id="bio" label="Bio" value={form.bio} onChange={onChange} error={errors.bio} maxLength={1000} hint="Tell recruiters about your work." className="col-12" />
            </div>
            <button type="submit" className="btn btn-primary mt-3 w-100 w-md-auto px-4" disabled={busy}>
              {busy ? "Saving..." : "Save profile"}
            </button>
          </form>
        </div>
      </div>

      {/* Applications */}
      <section className="mt-4 mt-md-5">
        <h2 className="h4 fw-bold mb-3">My applications</h2>
        <DataState
          loading={apps.loading}
          error={apps.error}
          data={apps.data}
          onRetry={apps.reload}
          isEmpty={apps.data?.length === 0}
          empty={
            <EmptyBlock title="No applications yet">
              <Link to="/auditions">Find an audition to apply to.</Link>
            </EmptyBlock>
          }
        >
          <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
            {apps.data?.map((ap) => (
              <div className="col" key={ap.id}>
                <div className="ct-card h-100 p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h3 className="h6 fw-bold mb-0">{ap.requirementTitle}</h3>
                    <ApplicationStatusBadge status={ap.status} />
                  </div>
                  <p className="mb-0 small text-secondary">Applied on {formatDate(ap.appliedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </DataState>
      </section>
    </div>
  );
}
