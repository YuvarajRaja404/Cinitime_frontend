import { listMovies } from "../api/movies.js";
import useFetch from "../hooks/useFetch.js";
import { MovieCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function Movies() {
  const { data, error, loading, reload } = useFetch(listMovies, []);
  return (
    <div className="container">
      <PageHeader title="Movies" />
      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.length === 0}
        empty={<EmptyBlock title="No movies yet">Check back soon.</EmptyBlock>}
      >
        {/* Sideways scroll with snapping on phones, grid from lg */}
        <div className="poster-row poster-row-wide">
          {data?.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      </DataState>
    </div>
  );
}
