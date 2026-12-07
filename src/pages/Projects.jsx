import { listProjects } from "../api/projects.js";
import useFetch from "../hooks/useFetch.js";
import { ProjectCard } from "../components/Cards.jsx";
import { DataState, EmptyBlock } from "../components/States.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function Projects() {
  const { data, error, loading, reload } = useFetch(listProjects, []);
  return (
    <div className="container">
      <PageHeader title="Projects" />
      <DataState
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        isEmpty={data?.length === 0}
        empty={<EmptyBlock title="No projects yet">Check back soon.</EmptyBlock>}
      >
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {data?.map((p) => (
            <div className="col" key={p.id}>
              <ProjectCard project={p} />
            </div>
          ))}
        </div>
      </DataState>
    </div>
  );
}
