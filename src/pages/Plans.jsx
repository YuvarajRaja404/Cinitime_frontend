import { useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { getMyActor } from "../api/actors.js";
import { listPlans } from "../api/plans.js";
import { updatePlan } from "../api/admin.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { TextArea, TextField } from "../components/FormField.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";

const rupees = (n) => (n === 0 ? "Free" : `₹${Number(n).toLocaleString("en-IN")}`);

// Admin edit form for one plan (PUT /admin/plans/{code}).
function PlanEditor({ plan, onSaved, onCancel }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: plan.name, pricePerMonth: String(plan.pricePerMonth), features: plan.features.join("\n") });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    const price = Number(form.pricePerMonth);
    if (form.pricePerMonth.trim() === "" || !Number.isFinite(price) || price < 0) {
      setErrors({ pricePerMonth: "Enter a price of 0 or more." });
      setBusy(false);
      return;
    }
    try {
      await updatePlan(plan.code, {
        name: form.name.trim(),
        pricePerMonth: price,
        features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
      });
      showToast(`${form.name.trim() || plan.name} plan saved`);
      onSaved();
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
      setBusy(false);
    }
  };

  const id = (n) => `${plan.code}-${n}`;
  return (
    <form onSubmit={submit} noValidate className="p-3 pt-0">
      {message && <div className="alert alert-danger">{message}</div>}
      <TextField id={id("name")} label="Name" value={form.name} onChange={(e) => onChange({ target: { name: "name", value: e.target.value } })} error={errors.name} className="mb-3" />
      <TextField
        id={id("price")}
        label="Price per month"
        type="number"
        inputMode="numeric"
        min={0}
        value={form.pricePerMonth}
        onChange={(e) => onChange({ target: { name: "pricePerMonth", value: e.target.value } })}
        error={errors.pricePerMonth}
        className="mb-3"
      />
      <TextArea
        id={id("features")}
        label="Features"
        hint="One per line"
        rows={5}
        value={form.features}
        onChange={(e) => onChange({ target: { name: "features", value: e.target.value } })}
        error={errors.features}
        className="mb-3"
      />
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary flex-grow-1" disabled={busy}>
          {busy ? "Saving..." : "Save"}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Plans() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user.role === "ADMIN";
  const plans = useFetch(listPlans, []);
  // An actor's current plan comes from their own profile.
  const mine = useFetch(() => (isAdmin ? Promise.resolve(null) : getMyActor()), [isAdmin]);
  const [editing, setEditing] = useState(null);
  const current = mine.data?.plan;

  return (
    <div className="container">
      <h1 className="page-title mb-1">Plans and payment</h1>
      <p className="text-secondary mb-4">
        {isAdmin ? "Edit what each plan shows to actors." : "Pick the plan that fits you. You can change it later."}
      </p>

      <DataState
        loading={plans.loading}
        error={plans.error}
        data={plans.data}
        onRetry={plans.reload}
        isEmpty={plans.data?.length === 0}
        empty={<EmptyBlock title="No plans yet">Check back soon.</EmptyBlock>}
      >
        <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3">
          {plans.data?.map((p) => {
            const isCurrent = current === p.code;
            return (
              <div className="col" key={p.code}>
                <article className={`ct-card h-100 d-flex flex-column ${isCurrent ? "border-primary" : ""}`} style={isCurrent ? { borderColor: "var(--brand)" } : undefined}>
                  <div className="p-3 pb-2">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <h2 className="h5 fw-bold mb-1">{p.name}</h2>
                      {isCurrent && <span className="badge text-bg-primary">Current plan</span>}
                    </div>
                    <p className="display-6 fw-bold mb-0">
                      {rupees(p.pricePerMonth)}
                      {p.pricePerMonth > 0 && <small className="fs-6 fw-normal text-secondary"> / month</small>}
                    </p>
                  </div>

                  {editing === p.code ? (
                    <PlanEditor
                      plan={p}
                      onSaved={() => {
                        setEditing(null);
                        plans.reload();
                      }}
                      onCancel={() => setEditing(null)}
                    />
                  ) : (
                    <>
                      <ul className="list-unstyled px-3 mb-3 flex-grow-1">
                        {p.features.map((f) => (
                          <li key={f} className="d-flex gap-2 mb-1">
                            <span className="text-primary" aria-hidden="true">&#10003;</span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="p-3 pt-0">
                        {isAdmin ? (
                          <button type="button" className="btn btn-outline-primary w-100" onClick={() => setEditing(p.code)}>
                            Edit plan
                          </button>
                        ) : (
                          <button
                            type="button"
                            className={`btn w-100 ${isCurrent ? "btn-outline-secondary" : "btn-primary"}`}
                            disabled={isCurrent}
                            onClick={() => showToast("Payment comes in a later phase", "info")}
                          >
                            {isCurrent ? "Your plan" : "Choose"}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
