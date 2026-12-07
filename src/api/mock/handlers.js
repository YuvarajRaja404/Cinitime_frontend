// One handler per endpoint in docs/API_CONTRACT.md. Nothing here is outside the contract.
import { db, nextId, findUser } from "./db.js";
import { avatarUrl } from "./seed.js";
import {
  badRequest, conflict, created, forbidden, has, newestFirst, noContent, notFound, ok, paginate, text, unauthorized,
} from "./helpers.js";
import { ADMIN_SETTABLE_STATUSES, CATEGORIES, PROJECT_TYPES, PLAN_CODES } from "../enums.js";

/* ---------- Shape builders (exact contract objects) ---------- */

const toUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, city: u.city, verified: u.verified });

const toCard = (u) => ({
  id: u.id, name: u.name, category: u.category, city: u.city, age: u.age,
  languages: [...u.languages], verified: u.verified, plan: u.plan, photoUrl: u.photoUrl,
});

const toDetail = (u) => ({
  ...toCard(u),
  bio: u.bio,
  media: u.media.map((m) => ({ id: m.id, type: m.type, url: m.url })),
});

const toRequirement = (r) => ({
  id: r.id, title: r.title, projectType: r.projectType, city: r.city, ageRange: r.ageRange,
  postedBy: findUser(r.ownerId)?.name ?? "Unknown",
  status: r.status,
  applicantCount: db.applications.filter((a) => a.requirementId === r.id).length,
  createdAt: r.createdAt,
});

const toApplication = (a) => ({
  id: a.id,
  requirementId: a.requirementId,
  requirementTitle: db.requirements.find((r) => r.id === a.requirementId)?.title ?? "",
  actor: toCard(findUser(a.actorId)),
  status: a.status,
  appliedAt: a.appliedAt,
});

const actors = () => db.users.filter((u) => u.role === "ACTOR");
const sortActors = (list) => [...list].sort((a, b) => Number(b.verified) - Number(a.verified) || a.id - b.id);
const openRequirements = () => db.requirements.filter((r) => r.status === "OPEN").sort(newestFirst);
const newsList = () => [...db.news].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
const toNews = (n) => ({
  id: n.id, headline: n.headline, category: n.category, publishedAt: n.publishedAt,
  body: n.body ?? "", imageUrl: n.imageUrl ?? null, videoUrl: n.videoUrl ?? null,
});
const toMovie = (m) => ({ id: m.id, title: m.title, genre: m.genre, language: m.language, posterUrl: m.posterUrl, trailerUrl: m.trailerUrl ?? null });
const newestMovies = () => [...db.movies].sort((a, b) => b.id - a.id);
const HTTP_RE = /^https?:\/\/\S+$/i;
const IMAGE_RE = /^(data:image\/|https?:\/\/|\/)/;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // contract limit
const MAX_MOCK_CHARS = 700000; // the mock keeps images in localStorage, which is small
const toPlan = (p) => ({ code: p.code, name: p.name, pricePerMonth: p.pricePerMonth, features: [...p.features] });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const makeToken = (user) => `mock-jwt.${user.id}`;

/* ---------- Route table ---------- */
// auth: undefined = public, "any" = any logged-in user, or an array of allowed roles.

export const routes = [];
const route = (method, path, auth, handler) => {
  const pattern = path.replace(":code", "([A-Za-z]+)").replace(/:\w+/g, "(\\d+)");
  routes.push({ method, re: new RegExp(`^${pattern}/?$`), auth, handler });
};

/* Auth */
route("post", "/auth/register", undefined, ({ body }) => {
  const fields = {};
  const role = body.role;
  if (role !== "ACTOR" && role !== "RECRUITER") fields.role = "Choose Actor or Recruiter.";
  const name = text(body.name);
  if (!name) fields.name = "Enter your name.";
  const email = text(body.email).toLowerCase();
  if (!EMAIL_RE.test(email)) fields.email = "Enter a valid email address.";
  if (typeof body.password !== "string" || body.password.length < 6) fields.password = "Use at least 6 characters.";
  const city = text(body.city);
  if (!city) fields.city = "Enter your city.";
  if (role === "ACTOR" && !CATEGORIES.includes(body.category)) fields.category = "Choose a category.";
  if (body.languages !== undefined && !(Array.isArray(body.languages) && body.languages.every((l) => typeof l === "string"))) {
    fields.languages = "Languages must be a list.";
  }
  if (Object.keys(fields).length) throw badRequest(fields);
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    throw conflict("An account with this email already exists.", { email: "This email is already registered." });
  }

  const user = {
    id: nextId("user"), name, email, password: body.password, role, city, verified: false, plan: "FREE",
  };
  if (role === "ACTOR") {
    Object.assign(user, {
      category: body.category,
      languages: (body.languages || []).map((l) => l.trim()).filter(Boolean),
      age: null,
      bio: "",
      photoUrl: avatarUrl(name, user.id),
      media: [],
    });
  }
  db.users.push(user);
  return created({ token: makeToken(user), user: toUser(user) });
});

route("post", "/auth/login", undefined, ({ body }) => {
  const fields = {};
  const email = text(body.email).toLowerCase();
  if (!email) fields.email = "Enter your email.";
  if (typeof body.password !== "string" || !body.password) fields.password = "Enter your password.";
  if (Object.keys(fields).length) throw badRequest(fields);
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || user.password !== body.password) {
    throw unauthorized("Wrong email or password.");
  }
  return ok({ token: makeToken(user), user: toUser(user) });
});

route("get", "/auth/me", "any", ({ user }) => ok(toUser(user)));

/* Public */
route("get", "/home", undefined, () =>
  ok({
    movies: newestMovies().slice(0, 4).map(toMovie),
    news: newsList().slice(0, 3).map(toNews),
    requirements: openRequirements().slice(0, 2).map(toRequirement),
    projects: db.projects.slice(0, 2),
    actors: sortActors(actors()).slice(0, 3).map(toCard),
  })
);

route("get", "/movies", undefined, () => ok(newestMovies().map(toMovie)));
route("get", "/news", undefined, ({ query }) => ok(paginate(newsList().map(toNews), query)));
route("get", "/projects", undefined, () => ok(db.projects));

route("get", "/requirements", undefined, ({ query }) => {
  let list = openRequirements();
  if (query.projectType) list = list.filter((r) => r.projectType === query.projectType);
  if (query.city) list = list.filter((r) => has(r.city, query.city));
  return ok(paginate(list.map(toRequirement), query));
});

route("get", "/actors", undefined, ({ query }) => {
  let list = actors();
  if (query.q) list = list.filter((u) => has(u.name, query.q) || has(u.city, query.q) || u.languages.some((l) => has(l, query.q)));
  if (query.category) list = list.filter((u) => u.category === query.category);
  if (query.city) list = list.filter((u) => has(u.city, query.city));
  return ok(paginate(sortActors(list).map(toCard), query));
});

route("get", "/plans", undefined, () => ok(db.plans.map(toPlan)));

/* Actor (/actors/me is registered before /actors/:id) */
route("get", "/actors/me", ["ACTOR"], ({ user }) => ok(toDetail(user)));

route("put", "/actors/me", ["ACTOR"], ({ user, body }) => {
  const fields = {};
  const name = text(body.name);
  if (!name) fields.name = "Enter your name.";
  const city = text(body.city);
  if (!city) fields.city = "Enter your city.";
  if (!CATEGORIES.includes(body.category)) fields.category = "Choose a category.";
  if (!(Array.isArray(body.languages) && body.languages.every((l) => typeof l === "string"))) fields.languages = "Languages must be a list.";
  const age = Number(body.age);
  if (body.age === "" || body.age === null || body.age === undefined || !Number.isInteger(age) || age < 1 || age > 100) {
    fields.age = "Enter an age between 1 and 100.";
  }
  if (body.bio !== undefined && (typeof body.bio !== "string" || body.bio.length > 1000)) fields.bio = "Keep the bio under 1000 characters.";
  if (body.photoUrl != null && body.photoUrl !== "" && !(typeof body.photoUrl === "string" && IMAGE_RE.test(body.photoUrl))) {
    fields.photoUrl = "Upload a photo again.";
  }
  if (Object.keys(fields).length) throw badRequest(fields);

  if (body.photoUrl) user.photoUrl = body.photoUrl;
  Object.assign(user, {
    name, city, category: body.category, age,
    languages: body.languages.map((l) => l.trim()).filter(Boolean),
    bio: (body.bio || "").trim(),
  });
  return ok(toDetail(user));
});

route("get", "/applications/me", ["ACTOR"], ({ user }) =>
  ok(db.applications.filter((a) => a.actorId === user.id).sort((a, b) => (a.appliedAt < b.appliedAt ? 1 : -1)).map(toApplication))
);

route("post", "/requirements/:id/apply", ["ACTOR"], ({ user, params }) => {
  const id = Number(params[0]);
  const req = db.requirements.find((r) => r.id === id);
  if (!req || req.status !== "OPEN") throw notFound("This audition is not open.");
  if (db.applications.some((a) => a.requirementId === id && a.actorId === user.id)) {
    throw conflict("You have already applied to this audition.");
  }
  const app = { id: nextId("application"), requirementId: id, actorId: user.id, status: "APPLIED", appliedAt: new Date().toISOString() };
  db.applications.push(app);
  return created(toApplication(app));
});

/* Any logged-in user */
route("get", "/actors/:id", "any", ({ params }) => {
  const u = actors().find((a) => a.id === Number(params[0]));
  if (!u) throw notFound("Actor not found.");
  return ok(toDetail(u));
});

/* Recruiter */
route("post", "/requirements", ["RECRUITER"], ({ user, body }) => {
  const fields = {};
  const title = text(body.title);
  if (!title) fields.title = "Enter a title.";
  else if (title.length > 120) fields.title = "Keep the title under 120 characters.";
  if (!PROJECT_TYPES.includes(body.projectType)) fields.projectType = "Choose a project type.";
  const city = text(body.city);
  if (!city) fields.city = "Enter a city.";
  const ageRange = text(body.ageRange);
  if (!ageRange) fields.ageRange = "Enter an age range.";
  if (body.description !== undefined && typeof body.description !== "string") fields.description = "Description must be text.";
  if (Object.keys(fields).length) throw badRequest(fields);

  const r = {
    id: nextId("requirement"), title, projectType: body.projectType, city, ageRange, ownerId: user.id,
    status: "PENDING", createdAt: new Date().toISOString(), description: text(body.description),
  };
  db.requirements.push(r);
  return created(toRequirement(r));
});

route("get", "/requirements/mine", ["RECRUITER"], ({ user }) =>
  ok(db.requirements.filter((r) => r.ownerId === user.id).sort(newestFirst).map(toRequirement))
);

route("get", "/requirements/:id/applications", ["RECRUITER"], ({ user, params }) => {
  const r = db.requirements.find((x) => x.id === Number(params[0]));
  if (!r) throw notFound("Requirement not found.");
  if (r.ownerId !== user.id) throw forbidden("Only the owner can see these applications.");
  return ok(db.applications.filter((a) => a.requirementId === r.id).sort((a, b) => (a.appliedAt < b.appliedAt ? 1 : -1)).map(toApplication));
});

route("get", "/shortlist", ["RECRUITER"], ({ user }) =>
  ok((db.shortlists[user.id] || []).map(findUser).filter(Boolean).map(toCard))
);

route("post", "/shortlist/:id", ["RECRUITER"], ({ user, params }) => {
  const actorId = Number(params[0]);
  if (!actors().some((a) => a.id === actorId)) throw notFound("Actor not found.");
  const list = (db.shortlists[user.id] ||= []);
  if (!list.includes(actorId)) list.push(actorId);
  return noContent();
});

route("delete", "/shortlist/:id", ["RECRUITER"], ({ user, params }) => {
  const actorId = Number(params[0]);
  db.shortlists[user.id] = (db.shortlists[user.id] || []).filter((id) => id !== actorId);
  return noContent();
});

/* Admin */
route("get", "/admin/stats", ["ADMIN"], () => {
  const price = Object.fromEntries(db.plans.map((p) => [p.code, p.pricePerMonth]));
  return ok({
    users: db.users.length,
    liveRequirements: db.requirements.filter((r) => r.status === "OPEN").length,
    pendingRequirements: db.requirements.filter((r) => r.status === "PENDING").length,
    revenue: actors().reduce((sum, u) => sum + (price[u.plan] || 0), 0),
  });
});

route("get", "/admin/users", ["ADMIN"], ({ query }) =>
  ok(paginate(db.users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, plan: u.plan, verified: u.verified })), query))
);

route("patch", "/admin/users/:id/verification", ["ADMIN"], ({ params, body }) => {
  const u = findUser(Number(params[0]));
  if (!u) throw notFound("User not found.");
  if (typeof body.verified !== "boolean") throw badRequest({ verified: "Send true or false." });
  u.verified = body.verified;
  return noContent();
});

route("get", "/admin/requirements", ["ADMIN"], ({ query }) =>
  ok(paginate([...db.requirements].sort(newestFirst).map(toRequirement), query))
);

route("patch", "/admin/requirements/:id/status", ["ADMIN"], ({ params, body }) => {
  const r = db.requirements.find((x) => x.id === Number(params[0]));
  if (!r) throw notFound("Requirement not found.");
  if (!ADMIN_SETTABLE_STATUSES.includes(body.status)) throw badRequest({ status: "Choose Open, Rejected or Closed." });
  r.status = body.status;
  return noContent();
});

route("post", "/admin/news", ["ADMIN"], ({ body }) => {
  const fields = {};
  const headline = text(body.headline);
  if (!headline) fields.headline = "Enter a headline.";
  const category = text(body.category);
  if (!category) fields.category = "Enter a category.";
  if (body.body != null && (typeof body.body !== "string" || body.body.length > 5000)) fields.body = "Keep the story under 5000 characters.";
  if (body.imageUrl != null && body.imageUrl !== "" && !(typeof body.imageUrl === "string" && IMAGE_RE.test(body.imageUrl))) {
    fields.imageUrl = "Upload the image again.";
  }
  if (body.videoUrl != null && body.videoUrl !== "" && !HTTP_RE.test(text(body.videoUrl))) fields.videoUrl = "Enter a full link starting with https://";
  if (Object.keys(fields).length) throw badRequest(fields);
  const n = {
    id: nextId("news"), headline, category, publishedAt: new Date().toISOString(),
    body: text(body.body), imageUrl: body.imageUrl || null, videoUrl: text(body.videoUrl) || null,
  };
  db.news.push(n);
  return created(toNews(n));
});

route("put", "/admin/plans/:code", ["ADMIN"], ({ params, body }) => {
  const code = params[0].toUpperCase();
  const plan = PLAN_CODES.includes(code) && db.plans.find((p) => p.code === code);
  if (!plan) throw notFound("Plan not found.");
  const fields = {};
  const name = text(body.name);
  if (!name) fields.name = "Enter a plan name.";
  const price = Number(body.pricePerMonth);
  if (body.pricePerMonth === "" || body.pricePerMonth == null || !Number.isFinite(price) || price < 0) fields.pricePerMonth = "Enter a price of 0 or more.";
  if (!(Array.isArray(body.features) && body.features.every((f) => typeof f === "string"))) fields.features = "Features must be a list.";
  if (Object.keys(fields).length) throw badRequest(fields);
  Object.assign(plan, { name, pricePerMonth: price, features: body.features.map((f) => f.trim()).filter(Boolean) });
  return ok(toPlan(plan));
});

/* Image upload (any logged-in user): POST /uploads/images, multipart field "file" */
route("post", "/uploads/images", "any", ({ body }) => {
  const f = body.file;
  if (!f) throw badRequest({ file: "Choose an image to upload." });
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) throw badRequest({ file: "Use a JPG, PNG or WebP image." });
  if (f.size > MAX_UPLOAD_BYTES) throw badRequest({ file: "This image is larger than 5 MB." });
  if (f.dataUrl.length > MAX_MOCK_CHARS) throw badRequest({ file: "This image is too large for the demo storage. Try a smaller one." });
  return created({ url: f.dataUrl });
});

/* Admin: movies */
function movieFields(body) {
  const fields = {};
  const title = text(body.title);
  if (!title) fields.title = "Enter the movie title.";
  else if (title.length > 120) fields.title = "Keep the title under 120 characters.";
  const genre = text(body.genre);
  if (!genre) fields.genre = "Enter a genre.";
  const language = text(body.language);
  if (!language) fields.language = "Enter the language.";
  if (typeof body.posterUrl !== "string" || !IMAGE_RE.test(body.posterUrl)) fields.posterUrl = "Upload a poster image.";
  if (body.trailerUrl != null && body.trailerUrl !== "" && !HTTP_RE.test(text(body.trailerUrl))) fields.trailerUrl = "Enter a full link starting with https://";
  if (Object.keys(fields).length) throw badRequest(fields);
  return { title, genre, language, posterUrl: body.posterUrl, trailerUrl: text(body.trailerUrl) || null };
}

route("post", "/admin/movies", ["ADMIN"], ({ body }) => {
  const data = movieFields(body);
  const movie = { id: Math.max(0, ...db.movies.map((m) => m.id)) + 1, ...data };
  db.movies.push(movie);
  return created(toMovie(movie));
});

route("put", "/admin/movies/:id", ["ADMIN"], ({ params, body }) => {
  const movie = db.movies.find((m) => m.id === Number(params[0]));
  if (!movie) throw notFound("Movie not found.");
  Object.assign(movie, movieFields(body));
  return ok(toMovie(movie));
});

route("delete", "/admin/movies/:id", ["ADMIN"], ({ params }) => {
  const id = Number(params[0]);
  if (!db.movies.some((m) => m.id === id)) throw notFound("Movie not found.");
  db.movies = db.movies.filter((m) => m.id !== id);
  return noContent();
});
