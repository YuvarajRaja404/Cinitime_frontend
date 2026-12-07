import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { listAllRequirements, setRequirementStatus } from "../api/admin.js";
import { PROJECT_TYPE_LABELS } from "../api/enums.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { RequirementStatusBadge } from "../components/Badges.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import Pagination from "../components/Pagination.jsx";
import { formatDate } from "../utils/format.js";

const PAGE_SIZE = 10;

// Buttons by current status:
//   PENDING  -> Approve (OPEN) and Reject (REJECTED)
//   OPEN     -> Take down (CLOSED)
//   CLOSED / REJECTED -> Approve (OPEN again)
function actionsFor(status) {
  if (status === "PENDING") return [{ label: "Approve", to: "OPEN", cls: "btn-primary" }, { label: "Reject", to: "REJECTED", cls: "btn-outline-danger" }];
  if (status === "OPEN") return [{ label: "Take down", to: "CLOSED", cls: "btn-outline-danger" }];
  return [{ label: "Approve", to: "OPEN", cls: "btn-outline-primary" }];
}

const DONE = { OPEN: "approved", REJECTED: "rejected", CLOSED: "taken down" };

export default function AdminRequirements() {
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, parseInt(params.get("page"), 10) || 0);
  const { data, error, loading, reload } = useFetch(() => listAllRequirements({ page, size: PAGE_SIZE }), [page]);
  const [busyId, setBusyId] = useState(null);

  const act = async (r, to) => {
    setBusyId(r.id);
    try {
      await setRequirementStatus(r.id, to);
      showToast(`${r.title} ${DONE[to]}`);
      reload();
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title mb-3">Moderate requirements</h1>
      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.content.length === 0}
        empty={<EmptyBlock title="No requirements yet" />}
      >
        <p className="text-secondary small" aria-live="polite">
          {data?.totalElements} requirements
        </p>
        <div className="ct-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col" className="d-none d-md-table-cell">Type</th>
                  <th scope="col" className="d-none d-lg-table-cell">City</th>
                  <th scope="col" className="d-none d-lg-table-cell">Posted by</th>
                  <th scope="col" className="d-none d-md-table-cell">Posted</th>
                  <th scope="col" className="d-none d-md-table-cell">Applicants</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.content.map((r) => (
                  <tr key={r.id}>
                    <td className="fw-semibold" style={{ minWidth: 160 }}>{r.title}</td>
                    <td className="d-none d-md-table-cell">{PROJECT_TYPE_LABELS[r.projectType] || r.projectType}</td>
                    <td className="d-none d-lg-table-cell">{r.city}</td>
                    <td className="d-none d-lg-table-cell">{r.postedBy}</td>
                    <td className="d-none d-md-table-cell text-nowrap">{formatDate(r.createdAt)}</td>
                    <td className="d-none d-md-table-cell">{r.applicantCount}</td>
                    <td>
                      <RequirementStatusBadge status={r.status} />
                    </td>
                    <td className="text-end">
                      <div className="d-flex flex-wrap justify-content-end gap-2">
                        {actionsFor(r.status).map((a) => (
                          <button
                            key={a.to}
                            type="button"
                            className={`btn btn-sm ${a.cls} text-nowrap`}
                            disabled={busyId === r.id}
                            onClick={() => act(r, a.to)}
                            aria-label={`${a.label}: ${r.title}`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Pagination
          page={data?.page ?? 0}
          totalPages={data?.totalPages ?? 0}
          onChange={(p) => setParams(p ? { page: String(p) } : {}, { replace: true })}
        />
      </DataState>
    </div>
  );
}
