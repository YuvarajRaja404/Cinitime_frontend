import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

// Buttons under an actor card, by role.
//   guest      -> "Log in to view" (returns to the profile after login)
//   recruiter  -> View profile + Add to shortlist / Shortlisted
//   actor/admin-> View profile
// `shortlist` is the object from useShortlist() (the page creates it once for all cards).
export function ActorActions({ actor, shortlist }) {
  const { user } = useAuth();
  const profilePath = `/actors/${actor.id}`;

  if (!user) {
    return (
      <Link className="btn btn-outline-primary w-100" to="/login" state={{ from: { pathname: profilePath }, needLogin: true }}>
        Log in to view
      </Link>
    );
  }

  if (user.role === "RECRUITER" && shortlist) {
    const on = shortlist.ids.has(actor.id);
    return (
      <div className="d-grid gap-2">
        <Link className="btn btn-outline-primary" to={profilePath}>
          View profile
        </Link>
        <button
          type="button"
          className={`btn ${on ? "btn-success" : "btn-primary"}`}
          onClick={() => shortlist.toggle(actor)}
          disabled={shortlist.busyId === actor.id}
          aria-pressed={on}
        >
          {on ? "Shortlisted" : "Add to shortlist"}
        </button>
      </div>
    );
  }

  return (
    <Link className="btn btn-outline-primary w-100" to={profilePath}>
      View profile
    </Link>
  );
}

// Button under an audition card, by role.
//   guest     -> "Log in to apply"
//   actor     -> Apply, then "Applied"
//   recruiter/admin -> nothing (the card shows status and applicant count)
// `apps` is the object from useMyApplications().
export function AuditionAction({ requirement, apps }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Link
        className="btn btn-outline-primary w-100"
        to="/login"
        state={{ from: { pathname: location.pathname, search: location.search }, needLogin: true }}
      >
        Log in to apply
      </Link>
    );
  }

  if (user.role === "ACTOR" && apps) {
    const done = apps.applied.has(requirement.id);
    if (!apps.ready) {
      return (
        <button type="button" className="btn btn-primary w-100" disabled aria-busy="true">
          Apply
        </button>
      );
    }
    return done ? (
      <button type="button" className="btn btn-success w-100" disabled>
        Applied
      </button>
    ) : (
      <button type="button" className="btn btn-primary w-100" onClick={() => apps.apply(requirement)} disabled={apps.busyId === requirement.id}>
        {apps.busyId === requirement.id ? "Applying..." : "Apply"}
      </button>
    );
  }

  return null;
}
