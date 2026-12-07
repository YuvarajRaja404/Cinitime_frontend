import { useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { listRequirements } from "../api/requirements.js";
import { PROJECT_TYPES, PROJECT_TYPE_LABELS } from "../api/enums.js";
import useFetch from "../hooks/useFetch.js";
import useMyApplications from "../hooks/useMyApplications.js";
import { RequirementCard } from "../components/Cards.jsx";
import { AuditionAction } from "../components/ActorActions.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import { SelectField } from "../components/FormField.jsx";
import Pagination from "../components/Pagination.jsx";
import PageHeader from "../components/PageHeader.jsx";

const PAGE_SIZE = 12;
const TYPE_OPTIONS = PROJECT_TYPES.map((t) => ({ value: t, label: PROJECT_TYPE_LABELS[t] }));
const CITIES = ["Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Hyderabad", "Kochi", "Kolkata", "Mumbai", "Pune"].map((c) => ({ value: c, label: c }));

// Open auditions (GET /requirements returns OPEN only).
export default function Auditions() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const projectType = params.get("projectType") || "";
  const city = params.get("city") || "";
  const page = Math.max(0, parseInt(params.get("page"), 10) || 0);

  const setParam = (changes, keepPage = false) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!keepPage) next.delete("page");
    setParams(next, { replace: true });
  };

  const { data, error, loading, reload } = useFetch(
    () => listRequirements({ projectType, city, page, size: PAGE_SIZE }),
    [projectType, city, page]
  );
  const apps = useMyApplications();
  const showMeta = user?.role === "RECRUITER" || user?.role === "ADMIN";
  const filtered = Boolean(projectType || city);

  return (
    <div className="container">
      <PageHeader title="Auditions" />

      <form className="ct-card p-3 mb-4" onSubmit={(e) => e.preventDefault()}>
        <div className="row g-3 align-items-end">
          <SelectField
            id="projectType"
            label="Project type"
            placeholder="All types"
            options={TYPE_OPTIONS}
            value={projectType}
            onChange={(e) => setParam({ projectType: e.target.value })}
            className="col-12 col-sm-6 col-lg-4"
          />
          <SelectField
            id="city"
            label="City"
            placeholder="All cities"
            options={CITIES}
            value={city}
            onChange={(e) => setParam({ city: e.target.value })}
            className="col-12 col-sm-6 col-lg-4"
          />
          <div className="col-12 col-lg-2">
            <button type="button" className="btn btn-outline-secondary w-100" onClick={() => setParams({}, { replace: true })} disabled={!filtered}>
              Clear
            </button>
          </div>
        </div>
      </form>

      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.content.length === 0}
        empty={
          <EmptyBlock title="No open auditions">
            {filtered ? "Try a different type or city." : "New auditions are added often. Check back soon."}
          </EmptyBlock>
        }
      >
        <p className="text-secondary small" aria-live="polite">
          {data?.totalElements} open {data?.totalElements === 1 ? "audition" : "auditions"}
        </p>
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data?.content.map((r) => (
            <div className="col" key={r.id}>
              <RequirementCard requirement={r} showMeta={showMeta} action={<AuditionAction requirement={r} apps={apps} />} />
            </div>
          ))}
        </div>
        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onChange={(p) => setParam({ page: p ? String(p) : "" }, true)} />
      </DataState>
    </div>
  );
}
