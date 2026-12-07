// Labelled inputs that show an error under the field (for example from the API's "fields").
// Sizes (44px tall, 16px font) come from styles.css.

function describedByIds(id, error, hint) {
  return [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
}

function Feedback({ id, error, hint }) {
  return (
    <>
      {error && (
        <div id={`${id}-error`} className="invalid-feedback">
          {error}
        </div>
      )}
      {hint && !error && (
        <div id={`${id}-hint`} className="form-text">
          {hint}
        </div>
      )}
    </>
  );
}

export function TextField({ id, label, error, hint, className = "", ...inputProps }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className={`form-control ${error ? "is-invalid" : ""}`}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedByIds(id, error, hint)}
        {...inputProps}
      />
      <Feedback id={id} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({ id, label, error, hint, className = "", rows = 4, ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      <textarea
        id={id}
        name={id}
        rows={rows}
        className={`form-control ${error ? "is-invalid" : ""}`}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedByIds(id, error, hint)}
        {...props}
      />
      <Feedback id={id} error={error} hint={hint} />
    </div>
  );
}

// options: [{ value, label }]
export function SelectField({ id, label, error, hint, options, placeholder, className = "", ...selectProps }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      <select
        id={id}
        name={id}
        className={`form-select ${error ? "is-invalid" : ""}`}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedByIds(id, error, hint)}
        {...selectProps}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Feedback id={id} error={error} hint={hint} />
    </div>
  );
}
