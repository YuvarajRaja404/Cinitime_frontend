import { useState } from "react";
import { createMovie, deleteMovie, updateMovie } from "../api/admin.js";
import { listMovies } from "../api/movies.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { TextField } from "../components/FormField.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
import { MovieCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import { isHttpUrl } from "../utils/youtube.js";

const EMPTY = { title: "", genre: "", language: "", posterUrl: "", trailerUrl: "" };

export default function AdminMovies() {
  const { showToast } = useToast();
  const movies = useFetch(listMovies, []);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
    setErrors({});
    setMessage("");
  };

  const startEdit = (m) => {
    setForm({ title: m.title, genre: m.genre, language: m.language, posterUrl: m.posterUrl, trailerUrl: m.trailerUrl || "" });
    setEditingId(m.id);
    setErrors({});
    setMessage("");
    setConfirmId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");
    const local = {};
    if (!form.title.trim()) local.title = "Enter the movie title.";
    if (!form.genre.trim()) local.genre = "Enter a genre.";
    if (!form.language.trim()) local.language = "Enter the language.";
    if (!form.posterUrl) local.posterUrl = "Upload a poster image.";
    if (form.trailerUrl.trim() && !isHttpUrl(form.trailerUrl)) local.trailerUrl = "Enter a full link starting with https://";
    if (Object.keys(local).length) {
      setErrors(local);
      return;
    }
    const body = {
      title: form.title.trim(),
      genre: form.genre.trim(),
      language: form.language.trim(),
      posterUrl: form.posterUrl,
    };
    if (form.trailerUrl.trim()) body.trailerUrl = form.trailerUrl.trim();

    setBusy(true);
    try {
      if (editingId) await updateMovie(editingId, body);
      else await createMovie(body);
      showToast(editingId ? "Movie updated" : "Movie added");
      reset();
      movies.reload();
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteMovie(id);
      showToast("Movie deleted");
      if (editingId === id) reset();
      setConfirmId(null);
      movies.reload();
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title mb-3">Manage movies</h1>

      <form className="ct-card p-3 p-md-4 mb-4 mb-md-5" onSubmit={onSubmit} noValidate style={{ maxWidth: 820 }}>
        <h2 className="h5 fw-bold mb-3">{editingId ? "Edit movie" : "Add a movie"}</h2>
        {message && (
          <div className="alert alert-danger" role="alert">
            {message}
          </div>
        )}
        <div className="row g-3">
          <TextField id="title" label="Title" type="text" maxLength={120} value={form.title} onChange={onChange} error={errors.title} className="col-12" />
          <TextField id="genre" label="Genre" type="text" placeholder="Drama" value={form.genre} onChange={onChange} error={errors.genre} className="col-12 col-md-6" />
          <TextField id="language" label="Language" type="text" placeholder="Tamil" value={form.language} onChange={onChange} error={errors.language} className="col-12 col-md-6" />
          <ImageUpload
            label="Poster image"
            value={form.posterUrl}
            onChange={(url) => setForm((f) => ({ ...f, posterUrl: url }))}
            error={errors.posterUrl}
            ratio={150}
            hint="Use a poster you have the right to show, such as one from the producer. Tall posters (2:3) look best."
            className="col-12 col-md-6 col-lg-4"
          />
          <TextField
            id="trailerUrl"
            label="Trailer link (optional)"
            type="url"
            inputMode="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={form.trailerUrl}
            onChange={onChange}
            error={errors.trailerUrl}
            hint="Shown as a Watch trailer link on the movie."
            className="col-12"
          />
        </div>
        <div className="d-flex flex-wrap gap-2 mt-3">
          <button type="submit" className="btn btn-primary px-4" disabled={busy}>
            {busy ? "Saving..." : editingId ? "Save changes" : "Add movie"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline-secondary" onClick={reset} disabled={busy}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="h4 fw-bold mb-3">All movies</h2>
      <DataState
        loading={movies.loading}
        error={movies.error}
        data={movies.data}
        onRetry={movies.reload}
        isEmpty={movies.data?.length === 0}
        empty={<EmptyBlock title="No movies yet">Add your first movie above.</EmptyBlock>}
      >
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3">
          {movies.data?.map((m) => (
            <div className="col" key={m.id}>
              <MovieCard
                movie={m}
                action={
                  confirmId === m.id ? (
                    <div className="d-grid gap-2">
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(m.id)}>
                        Confirm delete
                      </button>
                      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setConfirmId(null)}>
                        Keep
                      </button>
                    </div>
                  ) : (
                    <div className="d-grid gap-2">
                      <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => startEdit(m)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmId(m.id)}>
                        Delete
                      </button>
                    </div>
                  )
                }
              />
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}
