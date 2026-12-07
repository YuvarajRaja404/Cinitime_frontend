import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { listNews } from "../api/news.js";
import useFetch from "../hooks/useFetch.js";
import { NewsCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import Pagination from "../components/Pagination.jsx";
import PageHeader from "../components/PageHeader.jsx";

const PAGE_SIZE = 12;

export default function News() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, parseInt(params.get("page"), 10) || 0);
  const { data, error, loading, reload } = useFetch(() => listNews({ page, size: PAGE_SIZE }), [page]);
  const [openId, setOpenId] = useState(null);

  return (
    <div className="container">
      <PageHeader title="Cine news" />
      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.content.length === 0}
        empty={<EmptyBlock title="No news yet">Check back soon.</EmptyBlock>}
      >
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data?.content.map((n) => (
            <div className={openId === n.id ? "col w-100" : "col"} key={n.id}>
              <NewsCard news={n} expanded={openId === n.id} onToggle={() => setOpenId(openId === n.id ? null : n.id)} />
            </div>
          ))}
        </div>
        <Pagination
          page={data?.page ?? 0}
          totalPages={data?.totalPages ?? 0}
          onChange={(p) => setParams(p ? { page: String(p) } : {}, { replace: true })}
        />
      </DataState>
    </div>
  );
}
