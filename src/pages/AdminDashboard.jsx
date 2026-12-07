import { useState } from "react";
import { Link } from "react-router-dom";
import { getStats, listAllRequirements, setRequirementStatus } from "../api/admin.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { RequirementCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States.jsx";

const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

function StatCard({ label, value, tone }) {
  return (
    <div className="col">
      <div className="ct-card h-100 p-3">
        <p className="text-secondary small mb-1">{label}</p>
        <p className={`h2 fw-bold mb-0 ${tone || ""}`}>{value}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { showToast } = useToast();
  const stats = useFetch(getStats, []);
  // The contract has no status filter on this list, so the newest 100 are loaded and PENDING ones are picked out.
  const reqs = useFetch(() => listAllRequirements({ size: 100 }), []);
  const [busyId, setBusyId] = useState(null);

  const pending = reqs.data?.content.filter((r) => r.status === "PENDING");

  const decide = async (r, status) => {
    setBusyId(r.id);
    try {
      await setRequirementStatus(r.id, status);
      showToast(status === "OPEN" ? `Approved: ${r.title}` : `Rejected: ${r.title}`);
      stats.reload();
      reqs.reload();
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title mb-3">Admin dashboard</h1>

      {stats.loading && !stats.data && <LoadingBlock label="Loading stats" />}
      {stats.error && <ErrorBlock error={stats.error} onRetry={stats.reload} />}
      {stats.data && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-4 mb-md-5">
          <StatCard label="Users" value={stats.data.users.toLocaleString("en-IN")} />
          <StatCard label="Live requirements" value={stats.data.liveRequirements} />
          <StatCard label="Waiting for approval" value={stats.data.pendingRequirements} tone={stats.data.pendingRequirements > 0 ? "text-primary" : ""} />
          <StatCard label="Revenue" value={rupees(stats.data.revenue)} />
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h2 className="h4 fw-bold mb-0">Waiting for approval</h2>
        <Link to="/admin/requirements" className="fw-semibold d-inline-flex align-items-center" style={{ minHeight: 44 }}>
          Moderate all
        </Link>
      </div>

      <DataState
        loading={reqs.loading}
        error={reqs.error}
        data={reqs.data}
        onRetry={reqs.reload}
        isEmpty={pending?.length === 0}
        empty={<EmptyBlock title="Nothing is waiting">New requirements from recruiters will show up here.</EmptyBlock>}
      >
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {pending?.map((r) => (
            <div className="col" key={r.id}>
              <RequirementCard
                requirement={r}
                action={
                  <div className="d-grid gap-2">
                    <button type="button" className="btn btn-primary" disabled={busyId === r.id} onClick={() => decide(r, "OPEN")}>
                      Approve
                    </button>
                    <button type="button" className="btn btn-outline-danger" disabled={busyId === r.id} onClick={() => decide(r, "REJECTED")}>
                      Reject
                    </button>
                  </div>
                }
              />
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}
