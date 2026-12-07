// Previous / Next with "Page X of Y". Pages are 0-based in the API and shown 1-based here.
export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <nav className="d-flex align-items-center justify-content-center gap-3 mt-4" aria-label="Pages">
      <button type="button" className="btn btn-outline-secondary" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="text-secondary" aria-live="polite">
        Page {page + 1} of {totalPages}
      </span>
      <button type="button" className="btn btn-outline-secondary" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
