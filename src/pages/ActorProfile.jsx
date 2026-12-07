import { Link, useParams } from "react-router-dom";
import { getActor } from "../api/actors.js";
import { CATEGORY_LABELS } from "../api/enums.js";
import useFetch from "../hooks/useFetch.js";
import useShortlist from "../hooks/useShortlist.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { VerifiedBadge } from "../components/Cards.jsx";
import { ErrorBlock, LoadingBlock } from "../components/States.jsx";
import { joinList, titleCase } from "../utils/format.js";

// Full actor profile (GET /actors/{id}). Any logged-in user may open it; guests are sent to /login by the route guard.
export default function ActorProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: a, error, loading, reload } = useFetch(() => getActor(id), [id]);
  const shortlist = useShortlist();

  if (loading && !a) return <div className="container"><LoadingBlock label="Loading profile" /></div>;
  if (error) {
    return (
      <div className="container">
        <ErrorBlock error={error} onRetry={error.status === 404 ? undefined : reload} />
        <Link to="/explore" className="btn btn-outline-primary">Back to Explore actors</Link>
      </div>
    );
  }
  if (!a) return null;

  const photos = a.media.filter((m) => m.type === "PHOTO");
  const reels = a.media.filter((m) => m.type === "REEL");
  const on = shortlist.ids.has(a.id);

  return (
    <div className="container">
      <Link to="/explore" className="btn btn-link px-0 text-decoration-none">&larr; Explore actors</Link>

      <div className="row g-4 mt-0">
        <div className="col-12 col-md-5 col-lg-4">
          <div className="ct-card">
            <div className="ratio" style={{ "--bs-aspect-ratio": "125%" }}>
              <img className="ct-poster img-fluid" src={a.photoUrl} alt={a.name} loading="lazy" />
            </div>
          </div>
        </div>

        <div className="col-12 col-md-7 col-lg-8">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h1 className="page-title mb-0">{a.name}</h1>
            {a.verified && <VerifiedBadge />}
          </div>
          <p className="text-secondary">
            {CATEGORY_LABELS[a.category] || a.category} &middot; {a.city}
            {a.age != null && <> &middot; {a.age} yrs</>}
            {a.plan !== "FREE" && <> &middot; {titleCase(a.plan)} plan</>}
          </p>
          {a.languages.length > 0 && <p><strong>Languages:</strong> {joinList(a.languages)}</p>}

          <h2 className="h5 fw-bold mt-4">About</h2>
          <p>{a.bio || "No bio yet."}</p>

          {user?.role === "RECRUITER" && (
            <button
              type="button"
              className={`btn ${on ? "btn-success" : "btn-primary"}`}
              onClick={() => shortlist.toggle(a)}
              disabled={shortlist.busyId === a.id}
              aria-pressed={on}
            >
              {on ? "Shortlisted" : "Add to shortlist"}
            </button>
          )}
        </div>
      </div>

      <section className="mt-4 mt-md-5">
        <h2 className="h5 fw-bold mb-3">Photos</h2>
        {photos.length === 0 ? (
          <p className="text-secondary">No photos yet.</p>
        ) : (
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
            {photos.map((m) => (
              <div className="col" key={m.id}>
                <div className="ct-card ratio" style={{ "--bs-aspect-ratio": "100%" }}>
                  <img className="ct-poster img-fluid" src={m.url} alt={`${a.name} photo`} loading="lazy" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {reels.length > 0 && (
        <section className="mt-4">
          <h2 className="h5 fw-bold mb-3">Showreel</h2>
          <ul className="list-unstyled">
            {reels.map((m) => (
              <li key={m.id}>
                <a className="d-inline-flex align-items-center" style={{ minHeight: 44 }} href={m.url} target="_blank" rel="noopener noreferrer">
                  Watch reel
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
