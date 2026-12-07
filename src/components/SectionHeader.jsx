import { Link } from "react-router-dom";

// Section title with an optional "See all" link. It opens in the same tab, and the page it leads to
// has a "Back to home" button.
export default function SectionHeader({ title, seeAllTo, seeAllLabel = "See all" }) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
      <h2 className="h4 fw-bold mb-0">{title}</h2>
      {seeAllTo && (
        <Link className="btn btn-link text-decoration-none fw-semibold px-0" to={seeAllTo}>
          {seeAllLabel}
        </Link>
      )}
    </div>
  );
}
