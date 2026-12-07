import { useState } from "react";
import { Link } from "react-router-dom";
import { getShortlist, removeFromShortlist } from "../api/shortlist.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { ActorCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";

export default function Shortlist() {
  const { showToast } = useToast();
  const { data, error, loading, reload } = useFetch(getShortlist, []);
  const [busyId, setBusyId] = useState(null);

  const remove = async (actor) => {
    setBusyId(actor.id);
    try {
      await removeFromShortlist(actor.id);
      showToast(`${actor.name} removed from your shortlist`);
      reload();
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title mb-3">Shortlist</h1>
      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.length === 0}
        empty={
          <EmptyBlock title="Your shortlist is empty">
            <Link to="/explore">Explore actors and add the ones you like.</Link>
          </EmptyBlock>
        }
      >
        <p className="text-secondary small" aria-live="polite">
          {data?.length} {data?.length === 1 ? "actor" : "actors"} shortlisted
        </p>
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data?.map((a) => (
            <div className="col" key={a.id}>
              <ActorCard
                actor={a}
                action={
                  <div className="d-grid gap-2">
                    <Link className="btn btn-outline-primary" to={`/actors/${a.id}`}>
                      View profile
                    </Link>
                    <button type="button" className="btn btn-outline-danger" onClick={() => remove(a)} disabled={busyId === a.id}>
                      Remove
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
