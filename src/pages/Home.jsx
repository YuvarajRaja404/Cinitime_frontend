import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import useFetch from "../hooks/useFetch.js";
import useShortlist from "../hooks/useShortlist.js";
import useMyApplications from "../hooks/useMyApplications.js";
import { getHome } from "../api/home.js";
import SectionHeader from "../components/SectionHeader.jsx";
import { ActorCard, MovieCard, NewsCard, ProjectCard, RequirementCard } from "../components/Cards.jsx";
import { ActorActions, AuditionAction } from "../components/ActorActions.jsx";
import { ErrorBlock, LoadingBlock } from "../components/States.jsx";
import { LogoMark } from "../components/Logo.jsx";

// Hero text changes with the role of the logged-in account.
const HERO = {
  GUEST: {
    title: "Where cinema talent meets casting",
    text: "Actors build a portfolio and get found. Recruiters search verified talent and post auditions.",
  },
  ACTOR: {
    title: "Your next role is waiting",
    text: "Keep your portfolio fresh and apply to open auditions in one tap.",
  },
  RECRUITER: {
    title: "Find the right face for your project",
    text: "Search verified actors, build a shortlist and post your requirement.",
  },
  ADMIN: {
    title: "Keep Cinitimes running smoothly",
    text: "Approve requirements, verify talent and publish the latest news.",
  },
};

function HeroActions({ role }) {
  if (role === "ACTOR")
    return (
      <>
        <Link to="/auditions" className="btn btn-primary">Find auditions</Link>
        <Link to="/profile" className="btn btn-outline-light">My profile</Link>
      </>
    );
  if (role === "RECRUITER")
    return (
      <>
        <Link to="/explore" className="btn btn-primary">Explore actors</Link>
        <Link to="/post" className="btn btn-outline-light">Post requirement</Link>
      </>
    );
  if (role === "ADMIN")
    return (
      <>
        <Link to="/admin" className="btn btn-primary">Admin dashboard</Link>
        <Link to="/admin/requirements" className="btn btn-outline-light">Moderate requirements</Link>
      </>
    );
  return (
    <>
      <Link to="/register" className="btn btn-primary">Create account</Link>
      <Link to="/explore" className="btn btn-outline-light">Explore actors</Link>
    </>
  );
}

const STEPS = [
  { title: "Create your account", text: "Sign up as an actor or a recruiter. It takes a minute." },
  { title: "Build or post", text: "Actors add a portfolio. Recruiters post what they need." },
  { title: "Connect", text: "Actors apply in one tap. Recruiters shortlist the best fit." },
];

export default function Home() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useFetch(getHome, []);
  const shortlist = useShortlist();
  const apps = useMyApplications();
  const hero = HERO[user?.role] || HERO.GUEST;

  return (
    <div className="container">
      {/* Hero: stacked and centred on phones, side by side from md */}
      <section className="hero p-4 p-md-5 mb-4 mb-md-5">
        <div className="row align-items-center g-4">
          <div className="col-12 col-md-7 text-center text-md-start">
            <h1 className="mb-3">{hero.title}</h1>
            <p className="lead mb-4 opacity-75">{hero.text}</p>
            <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-2">
              <HeroActions role={user?.role} />
            </div>
          </div>
          <div className="col-12 col-md-5 text-center">
            <div className="hero-art ratio" style={{ "--bs-aspect-ratio": "100%" }}>
              <div className="d-flex align-items-center justify-content-center rounded-4" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)" }}>
                <div style={{ width: "46%" }}>
                  <LogoMark />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading && !data && <LoadingBlock label="Loading Cinitimes" />}
      {error && <ErrorBlock error={error} onRetry={reload} />}

      {data && (
        <>
          <section className="mb-4 mb-md-5">
            <SectionHeader title="Recent movies" seeAllTo="/movies" />
            <div className="poster-row">
              {data.movies.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          </section>

          {/* News and requirements: side by side from md, stacked below */}
          <div className="row g-4 mb-4 mb-md-5">
            <section className="col-12 col-md-6">
              <SectionHeader title="Cine news" seeAllTo="/news" />
              <div className="d-grid gap-3">
                {data.news.map((n) => (
                  <NewsCard key={n.id} news={n} />
                ))}
              </div>
            </section>
            <section className="col-12 col-md-6">
              <SectionHeader title="Recent requirements" seeAllTo="/auditions" />
              <div className="d-grid gap-3">
                {data.requirements.map((r) => (
                  <RequirementCard
                    key={r.id}
                    requirement={r}
                    showMeta={user?.role === "RECRUITER" || user?.role === "ADMIN"}
                    action={<AuditionAction requirement={r} apps={apps} />}
                  />
                ))}
              </div>
            </section>
          </div>

          <section className="mb-4 mb-md-5">
            <SectionHeader title="New projects" seeAllTo="/projects" />
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
              {data.projects.map((p) => (
                <div className="col" key={p.id}>
                  <ProjectCard project={p} />
                </div>
              ))}
            </div>
          </section>

          <section className="mb-4 mb-md-5">
            <SectionHeader title="Explore actors" seeAllTo="/explore" />
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
              {data.actors.map((a) => (
                <div className="col" key={a.id}>
                  <ActorCard actor={a} action={<ActorActions actor={a} shortlist={shortlist} />} />
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="mb-2" aria-labelledby="how">
        <h2 id="how" className="h4 fw-bold mb-3">How it works</h2>
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {STEPS.map((s, i) => (
            <div className="col" key={s.title}>
              <div className="ct-card h-100 p-3 d-flex gap-3 align-items-start">
                <span className="step-number flex-shrink-0">{i + 1}</span>
                <div>
                  <h3 className="h6 fw-bold mb-1">{s.title}</h3>
                  <p className="mb-0 small text-secondary">{s.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
