// Loading, error and empty states used by every page that loads data.

export function LoadingBlock({ label = "Loading" }) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border text-primary" />
      <div className="text-secondary mt-2">{label}...</div>
    </div>
  );
}

export function ErrorBlock({ error, onRetry }) {
  return (
    <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2" role="alert">
      <span>{error?.message || "Something went wrong. Please try again."}</span>
      {onRetry && (
        <button type="button" className="btn btn-outline-danger btn-sm align-self-start" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyBlock({ title, children }) {
  return (
    <div className="ct-card text-center p-4 p-md-5">
      <p className="h5 mb-1">{title}</p>
      {children && <div className="text-secondary">{children}</div>}
    </div>
  );
}

// Standard pattern: spinner first time, error with retry, empty message, else the content.
// `isEmpty` tells whether the loaded data has nothing to show.
export function DataState({ loading, error, data, onRetry, isEmpty, empty, children }) {
  if (error) return <ErrorBlock error={error} onRetry={onRetry} />;
  if (!data) return loading ? <LoadingBlock /> : null;
  if (isEmpty) return empty;
  return <div style={{ opacity: loading ? 0.55 : 1, transition: "opacity .15s" }}>{children}</div>;
}
