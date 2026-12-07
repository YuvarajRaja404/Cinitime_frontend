import { useId, useRef, useState } from "react";
import { uploadImage } from "../api/uploads.js";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 15 * 1024 * 1024; // before shrinking

// Pick a photo, upload it, and report the stored URL through onChange(url).
// `ratio` is the preview height as a percent of its width (100 = square, 150 = poster, 56 = banner).
export default function ImageUpload({ label, value, onChange, error, hint, ratio = 100, className = "", removable = true, showPreview = true }) {
  const id = useId();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allows choosing the same file again
    if (!file) return;
    setProblem("");
    if (!TYPES.includes(file.type)) {
      setProblem("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setProblem("This image is too large. Choose one under 15 MB.");
      return;
    }
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      setProblem(err.fields?.file || err.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const shownError = problem || error;

  return (
    <div className={className}>
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      {value && showPreview && (
        <div className="ratio mb-2 upload-preview" style={{ "--bs-aspect-ratio": `${ratio}%` }}>
          <img src={value} alt="Selected" className="ct-poster img-fluid rounded" />
        </div>
      )}
      <div className="d-flex flex-wrap gap-2">
        <input
          ref={input}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="visually-hidden"
          onChange={onPick}
          aria-describedby={shownError ? `${id}-err` : undefined}
        />
        <button type="button" className="btn btn-outline-primary" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? "Uploading..." : value ? "Change image" : "Choose image"}
        </button>
        {removable && value && !busy && (
          <button type="button" className="btn btn-outline-secondary" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
      {shownError ? (
        <div id={`${id}-err`} className="text-danger small mt-1" role="alert">
          {shownError}
        </div>
      ) : (
        hint && <div className="form-text">{hint}</div>
      )}
    </div>
  );
}
