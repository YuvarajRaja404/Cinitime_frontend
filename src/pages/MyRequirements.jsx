import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listMyRequirements, listRequirementApplications } from "../api/requirements.js";
import useFetch from "../hooks/useFetch.js";
import { ActorCard, RequirementCard } from "../components/Cards.jsx";
import { ApplicationStatusBadge } from "../components/Badges.jsx";
import { DataState, EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States.jsx";
import { formatDate } from "../utils/format.js";

// Applicants for one requirement (GET /requirements/{id}/applications, owner only).
function Applicants({ requirement, onClose }) {
  const ref = useRef(null);
  const { data, error, loading, reload } = useFetch(() => listRequirementApplications(requirement.id), [requirement.id]);

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [requirement.id]);

  return (
    <section ref={ref} className="mt-4 mt-md-5 policy-section" aria-label={`Applicants for ${requirement.title}`}>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h2 className="h4 fw-bold mb-0">Applicants for {requirement.title}</h2>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
          Close
        </button>
      </div>
      {loading && !data && <LoadingBlock label="Loading applicants" />}
      {error && <ErrorBlock error={error} onRetry={reload} />}
      {data && data.length === 0 && <EmptyBlock title="No applicants yet">Actors who apply will show up here.</EmptyBlock>}
      {data && data.length > 0 && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data.map((ap) => (
            <div className="col" key={ap.id}>
              <ActorCard
                actor={ap.actor}
                action={
                  <div className="d-grid gap-2">
                    <div className="d-flex justify-content-between align-items-center small text-secondary">
                      <ApplicationStatusBadge status={ap.status} />
                      <span>{formatDate(ap.appliedAt)}</span>
                    </div>
                    <Link className="btn btn-outline-primary" to={`/actors/${ap.actor.id}`}>
                      View profile
                    </Link>
                  </div>
                }
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function MyRequirements() {
  const { data, error, loading, reload } = useFetch(listMyRequirements, []);
  const [selectedId, setSelectedId] = useState(null);
  const selected = data?.find((r) => r.id === selectedId);

  return (
    <div className="container">
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h1 className="page-title mb-0">My requirements</h1>
        <Link to="/post" className="btn btn-primary">
          Post requirement
        </Link>
      </div>

      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.length === 0}
        empty={
          <EmptyBlock title="You have not posted anything yet">
            <Link to="/post">Post your first requirement.</Link>
          </EmptyBlock>
        }
      >
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data?.map((r) => (
            <div className="col" key={r.id}>
              <RequirementCard
                requirement={r}
                showMeta
                action={
                  <button
                    type="button"
                    className={`btn w-100 ${selectedId === r.id ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setSelectedId(selectedId === r.id ? null : r.id)}
                    disabled={r.applicantCount === 0}
                    aria-expanded={selectedId === r.id}
                  >
                    {r.applicantCount === 0 ? "No applicants yet" : selectedId === r.id ? "Hide applicants" : "View applicants"}
                  </button>
                }
              />
            </div>
          ))}
        </div>
        {selected && <Applicants requirement={selected} onClose={() => setSelectedId(null)} />}
      </DataState>
    </div>
  );
}
