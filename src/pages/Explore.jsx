import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { listActors } from "../api/actors.js";
import { CATEGORIES, CATEGORY_LABELS } from "../api/enums.js";
import useFetch from "../hooks/useFetch.js";
import useDebounced from "../hooks/useDebounced.js";
import useShortlist from "../hooks/useShortlist.js";
import { ActorCard } from "../components/Cards.jsx";
import { ActorActions } from "../components/ActorActions.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import { SelectField, TextField } from "../components/FormField.jsx";
import Pagination from "../components/Pagination.jsx";
import PageHeader from "../components/PageHeader.jsx";

const PAGE_SIZE = 12;
const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }));

// Search, category and city filters live in the URL, so a search can be shared or reopened.
export default function Explore() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const urlQ = params.get("q") || "";
  const urlCity = params.get("city") || "";
  const page = Math.max(0, parseInt(params.get("page"), 10) || 0);

  // Text boxes update at once; the request waits until typing pauses.
  const [q, setQ] = useState(urlQ);
  const [city, setCity] = useState(urlCity);
  const dq = useDebounced(q.trim());
  const dcity = useDebounced(city.trim());

  const setParam = (changes, keepPage = false) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!keepPage) next.delete("page");
    setParams(next, { replace: true });
  };

  // Push the debounced text into the URL (and back to page 1).
  useEffect(() => {
    if (dq !== urlQ || dcity !== urlCity) setParam({ q: dq, city: dcity });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, dcity]);

  const { data, error, loading, reload } = useFetch(
    () => listActors({ q: urlQ, category, city: urlCity, page, size: PAGE_SIZE }),
    [urlQ, category, urlCity, page]
  );
  const shortlist = useShortlist();
  const filtered = Boolean(urlQ || category || urlCity);

  const clear = () => {
    setQ("");
    setCity("");
    setParams({}, { replace: true });
  };

  return (
    <div className="container">
      <PageHeader title="Explore actors" />

      <form className="ct-card p-3 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="row g-3 align-items-end">
          <TextField
            id="q"
            label="Search"
            type="search"
            inputMode="search"
            placeholder="Name, city or language"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="col-12 col-md-6 col-lg-4"
          />
          <SelectField
            id="category"
            label="Category"
            placeholder="All categories"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(e) => setParam({ category: e.target.value })}
            className="col-12 col-sm-6 col-md-3 col-lg-3"
          />
          <TextField
            id="city"
            label="City"
            type="text"
            autoComplete="address-level2"
            placeholder="Any city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="col-12 col-sm-6 col-md-3 col-lg-3"
          />
          <div className="col-12 col-lg-2">
            <button type="button" className="btn btn-outline-secondary w-100" onClick={clear} disabled={!filtered && !q && !city}>
              Clear
            </button>
          </div>
        </div>
      </form>

      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.content.length === 0}
        empty={
          <EmptyBlock title="No actors found">
            {filtered ? "Try a different search or clear the filters." : "Check back soon."}
          </EmptyBlock>
        }
      >
        <p className="text-secondary small" aria-live="polite">
          {data?.totalElements} {data?.totalElements === 1 ? "actor" : "actors"}
        </p>
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data?.content.map((a) => (
            <div className="col" key={a.id}>
              <ActorCard actor={a} action={<ActorActions actor={a} shortlist={shortlist} />} />
            </div>
          ))}
        </div>
        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onChange={(p) => setParam({ page: p ? String(p) : "" }, true)} />
      </DataState>
    </div>
  );
}
