import { Link } from "react-router-dom";

// Page title with a "Back to home" button. These pages often open in a new tab from the home page,
// so there is no browser history to go back to.
export default function PageHeader({ title, children }) {
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <h1 className="page-title mb-0">{title}</h1>
      <div className="d-flex align-items-center gap-2">
        {children}
        <Link to="/" className="btn btn-outline-secondary btn-sm">
          <span aria-hidden="true">&larr;</span> Back to home
        </Link>
      </div>
    </div>
  );
}
