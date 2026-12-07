import { useId, useState } from "react";
import { CATEGORY_LABELS, PROJECT_TYPE_LABELS, REQUIREMENT_STATUS_LABELS } from "../api/enums.js";
import { formatDate, joinList, titleCase } from "../utils/format.js";
import VideoEmbed from "./VideoEmbed.jsx";

// Fixed aspect ratios keep the layout from jumping while images load.
const ratio = (percent) => ({ "--bs-aspect-ratio": `${percent}%` });

export function VerifiedBadge() {
  return <span className="badge badge-soft">Verified</span>;
}

/* ---------- Actor ---------- */
// `action` is a node shown at the bottom (see ActorActions).
export function ActorCard({ actor, action }) {
  return (
    <article className="ct-card h-100 d-flex flex-column">
      <div className="ratio" style={ratio(125)}>
        <img className="ct-poster img-fluid" src={actor.photoUrl} alt={actor.name} loading="lazy" />
      </div>
      <div className="p-3 flex-grow-1">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
          <h3 className="h6 fw-bold mb-0">{actor.name}</h3>
          {actor.verified && <VerifiedBadge />}
        </div>
        <p className="mb-1 text-secondary small">
          {CATEGORY_LABELS[actor.category] || actor.category} &middot; {actor.city}
          {actor.age != null && <> &middot; {actor.age} yrs</>}
        </p>
        {actor.languages?.length > 0 && <p className="mb-2 small">{joinList(actor.languages)}</p>}
        {actor.plan && actor.plan !== "FREE" && <span className="badge text-bg-dark">{titleCase(actor.plan)}</span>}
      </div>
      {action && <div className="p-3 pt-0">{action}</div>}
    </article>
  );
}

/* ---------- Requirement (audition) ---------- */
// showMeta adds the status and applicant count (recruiters and admins).
export function RequirementCard({ requirement: r, action, showMeta = false }) {
  return (
    <article className="ct-card h-100 d-flex flex-column">
      <div className="p-3 flex-grow-1">
        <div className="d-flex flex-wrap gap-2 mb-2">
          <span className="badge badge-soft">{PROJECT_TYPE_LABELS[r.projectType] || r.projectType}</span>
          {showMeta && (
            <span className={`badge ${r.status === "OPEN" ? "text-bg-success" : r.status === "PENDING" ? "text-bg-warning" : "text-bg-secondary"}`}>
              {REQUIREMENT_STATUS_LABELS[r.status] || r.status}
            </span>
          )}
        </div>
        <h3 className="h6 fw-bold">{r.title}</h3>
        <ul className="list-unstyled small text-secondary mb-0">
          <li>{r.city}</li>
          <li>Age {r.ageRange}</li>
          <li>Posted by {r.postedBy}</li>
          <li>{formatDate(r.createdAt)}</li>
          {showMeta && (
            <li className="fw-semibold text-body">
              {r.applicantCount} {r.applicantCount === 1 ? "applicant" : "applicants"}
            </li>
          )}
        </ul>
      </div>
      {action && <div className="p-3 pt-0">{action}</div>}
    </article>
  );
}

/* ---------- Movie ---------- */
// `action` is an optional node shown at the bottom (the admin uses it for Edit and Delete).
export function MovieCard({ movie, action }) {
  return (
    <article className="ct-card h-100 d-flex flex-column">
      <div className="ratio" style={ratio(150)}>
        <img className="ct-poster img-fluid" src={movie.posterUrl} alt={`${movie.title} poster`} loading="lazy" />
      </div>
      <div className="p-2 p-md-3 flex-grow-1">
        <h3 className="h6 fw-bold mb-1">{movie.title}</h3>
        <p className="mb-0 small text-secondary">
          {movie.genre} &middot; {movie.language}
        </p>
        {movie.trailerUrl && (
          <a className="small fw-semibold d-inline-block mt-1" href={movie.trailerUrl} target="_blank" rel="noopener noreferrer">
            Watch trailer
          </a>
        )}
      </div>
      {action && <div className="p-2 p-md-3 pt-0">{action}</div>}
    </article>
  );
}

/* ---------- News ---------- */
// Click the card to read more. It can be controlled (expanded + onToggle) or manage itself.
export function NewsCard({ news, expanded, onToggle }) {
  const [own, setOwn] = useState(false);
  const open = expanded ?? own;
  const toggle = onToggle ?? (() => setOwn((v) => !v));
  const panelId = useId();
  const hasMore = Boolean(news.body || news.imageUrl || news.videoUrl);

  return (
    <article className="ct-card h-100">
      {open && news.imageUrl && (
        <div className="news-banner">
          <img className="ct-poster" src={news.imageUrl} alt="" loading="lazy" />
        </div>
      )}
      <div className="p-3">
        <button
          type="button"
          className="news-toggle"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
        >
          <span className="badge badge-soft mb-2">{news.category}</span>
          <span className="d-block h6 fw-bold mb-2">{news.headline}</span>
          <span className="d-flex justify-content-between align-items-center small text-secondary">
            <span>{formatDate(news.publishedAt)}</span>
            <span className="fw-semibold text-primary">{open ? "Show less" : "Read more"}</span>
          </span>
        </button>
        <div id={panelId} hidden={!open}>
          {open && (
            <div className="mt-3 pt-3 border-top">
              {news.body
                ? news.body.split(/\n{2,}/).map((para, i) => (
                    <p key={i} className="mb-2">
                      {para}
                    </p>
                  ))
                : !hasMore && <p className="mb-2 text-secondary">No more details for this story.</p>}
              {news.videoUrl && (
                <div className="mt-3" style={{ maxWidth: 720 }}>
                  <VideoEmbed url={news.videoUrl} title={news.headline} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------- Project ---------- */
export function ProjectCard({ project }) {
  return (
    <article className="ct-card h-100 p-3">
      <span className="badge badge-soft mb-2">{project.stage}</span>
      <h3 className="h6 fw-bold mb-2">{project.title}</h3>
      <p className="mb-0 small text-secondary">{project.note}</p>
    </article>
  );
}
