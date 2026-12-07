import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { listUsers, setVerification } from "../api/admin.js";
import { ROLE_LABELS } from "../api/enums.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { VerifiedPill } from "../components/Badges.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import Pagination from "../components/Pagination.jsx";
import { titleCase } from "../utils/format.js";

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, parseInt(params.get("page"), 10) || 0);
  const { data, error, loading, reload } = useFetch(() => listUsers({ page, size: PAGE_SIZE }), [page]);
  const [busyId, setBusyId] = useState(null);

  const toggle = async (u) => {
    setBusyId(u.id);
    try {
      await setVerification(u.id, !u.verified);
      showToast(u.verified ? `Badge removed from ${u.name}` : `${u.name} is now verified`);
      reload();
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title mb-3">Manage users</h1>
      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.content.length === 0}
        empty={<EmptyBlock title="No users yet" />}
      >
        <p className="text-secondary small" aria-live="polite">
          {data?.totalElements} users
        </p>
        <div className="ct-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col" className="d-none d-md-table-cell">Email</th>
                  <th scope="col" className="d-none d-sm-table-cell">Role</th>
                  <th scope="col" className="d-none d-md-table-cell">Plan</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.content.map((u) => (
                  <tr key={u.id}>
                    <td className="fw-semibold">{u.name}</td>
                    <td className="d-none d-md-table-cell text-break">{u.email}</td>
                    <td className="d-none d-sm-table-cell">{ROLE_LABELS[u.role] || u.role}</td>
                    <td className="d-none d-md-table-cell">{titleCase(u.plan)}</td>
                    <td>
                      <VerifiedPill verified={u.verified} />
                    </td>
                    <td className="text-end">
                      {u.role === "ADMIN" ? (
                        <span className="text-secondary">&mdash;</span>
                      ) : (
                        <button
                          type="button"
                          className={`btn btn-sm ${u.verified ? "btn-outline-danger" : "btn-primary"} text-nowrap`}
                          disabled={busyId === u.id}
                          onClick={() => toggle(u)}
                          aria-label={`${u.verified ? "Remove badge from" : "Verify"} ${u.name}`}
                        >
                          {u.verified ? "Remove badge" : "Verify"}
                        </button>
                      )}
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
