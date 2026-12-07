import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRequirement } from "../api/requirements.js";
import { PROJECT_TYPES, PROJECT_TYPE_LABELS } from "../api/enums.js";
import { useToast } from "../components/Toast.jsx";
import { SelectField, TextArea, TextField } from "../components/FormField.jsx";

const TYPE_OPTIONS = PROJECT_TYPES.map((t) => ({ value: t, label: PROJECT_TYPE_LABELS[t] }));

export default function PostRequirement() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState({ title: "", projectType: "", city: "", ageRange: "", description: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");

    // Quick checks so an empty form does not need a round trip.
    const local = {};
    if (!form.title.trim()) local.title = "Enter a title.";
    if (!form.projectType) local.projectType = "Choose a project type.";
    if (!form.city.trim()) local.city = "Enter a city.";
    if (!form.ageRange.trim()) local.ageRange = "Enter an age range, for example 25-35.";
    if (Object.keys(local).length) {
      setErrors(local);
      return;
    }

    setBusy(true);
    try {
      const payload = {
        title: form.title.trim(),
        projectType: form.projectType,
        city: form.city.trim(),
        ageRange: form.ageRange.trim(),
      };
      if (form.description.trim()) payload.description = form.description.trim();
      await createRequirement(payload);
      showToast("Requirement submitted. It shows as Pending approval until an admin approves it.");
      navigate("/my-requirements");
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <h1 className="page-title mb-1">Post requirement</h1>
      <p className="text-secondary mb-4">Tell actors what you are casting. An admin approves it before it goes live.</p>

      <form className="ct-card p-3 p-md-4" onSubmit={onSubmit} noValidate>
        {message && (
          <div className="alert alert-danger" role="alert">
            {message}
          </div>
        )}
        <div className="row g-3">
          <TextField id="title" label="Title" type="text" placeholder="Lead actor for a web series" maxLength={120} value={form.title} onChange={onChange} error={errors.title} className="col-12" />
          <SelectField
            id="projectType"
            label="Project type"
            placeholder="Choose a type"
            options={TYPE_OPTIONS}
            value={form.projectType}
            onChange={onChange}
            error={errors.projectType}
            className="col-12 col-md-6"
          />
          <TextField id="city" label="City" type="text" autoComplete="address-level2" value={form.city} onChange={onChange} error={errors.city} className="col-12 col-md-6" />
          <TextField id="ageRange" label="Age range" type="text" placeholder="25-35" value={form.ageRange} onChange={onChange} error={errors.ageRange} className="col-12 col-md-6" />
          <TextArea id="description" label="Details (optional)" value={form.description} onChange={onChange} error={errors.description} className="col-12" />
        </div>
        <button type="submit" className="btn btn-primary mt-3 px-4" disabled={busy}>
          {busy ? "Submitting..." : "Submit requirement"}
        </button>
      </form>
    </div>
  );
}
