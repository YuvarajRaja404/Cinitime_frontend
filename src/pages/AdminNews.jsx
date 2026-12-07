import { useState } from "react";
import { publishNews } from "../api/admin.js";
import { listNews } from "../api/news.js";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../components/Toast.jsx";
import { TextArea, TextField } from "../components/FormField.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
import { NewsCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import { isHttpUrl } from "../utils/youtube.js";

const EMPTY = { headline: "", category: "", body: "", imageUrl: "", videoUrl: "" };

export default function AdminNews() {
  const { showToast } = useToast();
  const latest = useFetch(() => listNews({ page: 0, size: 6 }), []);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState(null);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");
    const local = {};
    if (!form.headline.trim()) local.headline = "Enter a headline.";
    if (!form.category.trim()) local.category = "Enter a category.";
    if (form.videoUrl.trim() && !isHttpUrl(form.videoUrl)) local.videoUrl = "Enter a full link starting with https://";
    if (Object.keys(local).length) {
      setErrors(local);
      return;
    }
    const body = { headline: form.headline.trim(), category: form.category.trim() };
    if (form.body.trim()) body.body = form.body.trim();
    if (form.imageUrl) body.imageUrl = form.imageUrl;
    if (form.videoUrl.trim()) body.videoUrl = form.videoUrl.trim();

    setBusy(true);
    try {
      await publishNews(body);
      showToast("News published");
      setForm(EMPTY);
      latest.reload();
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.fields ? "" : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title mb-3">Publish news</h1>

      <form className="ct-card p-3 p-md-4 mb-4 mb-md-5" onSubmit={onSubmit} noValidate style={{ maxWidth: 820 }}>
        {message && (
          <div className="alert alert-danger" role="alert">
            {message}
          </div>
        )}
        <div className="row g-3">
          <TextField id="headline" label="Headline" type="text" maxLength={200} value={form.headline} onChange={onChange} error={errors.headline} className="col-12" />
          <TextField id="category" label="Category" type="text" placeholder="Industry" value={form.category} onChange={onChange} error={errors.category} className="col-12 col-md-6" />
          <TextArea
            id="body"
            label="Story (optional)"
            rows={6}
            maxLength={5000}
            value={form.body}
            onChange={onChange}
            error={errors.body}
            hint="Readers see this when they click the headline. Leave a blank line between paragraphs."
            className="col-12"
          />
          <ImageUpload
            label="Image (optional)"
            value={form.imageUrl}
            onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
            error={errors.imageUrl}
            ratio={56}
            hint="Wide images (16:9) look best. JPG, PNG or WebP."
            className="col-12 col-md-8"
          />
          <TextField
            id="videoUrl"
            label="YouTube link (optional)"
            type="url"
            inputMode="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={form.videoUrl}
            onChange={onChange}
            error={errors.videoUrl}
            hint="The video plays inside the story."
            className="col-12"
          />
        </div>
        <button type="submit" className="btn btn-primary mt-3 px-4" disabled={busy}>
          {busy ? "Publishing..." : "Publish"}
        </button>
      </form>

      <h2 className="h4 fw-bold mb-3">Latest news</h2>
      <DataState
        loading={latest.loading}
        error={latest.error}
        data={latest.data}
        onRetry={latest.reload}
        isEmpty={latest.data?.content.length === 0}
        empty={<EmptyBlock title="No news yet" />}
      >
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {latest.data?.content.map((n) => (
            <div className={openId === n.id ? "col w-100" : "col"} key={n.id}>
              <NewsCard news={n} expanded={openId === n.id} onToggle={() => setOpenId(openId === n.id ? null : n.id)} />
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}
