// Seed data for the in-memory mock. Every object is built to match docs/API_CONTRACT.md.
// Where the contract does not fix a value format, the choice is listed in ./README.md.

const DAY = 86400000;
const daysAgo = (n) => new Date(Date.now() - n * DAY).toISOString();

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const svgUrl = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
const HUES = [350, 8, 22, 200, 262, 160];

// Self-contained placeholder images, so the mock works offline.
export function avatarUrl(name, seed = 0) {
  const h = HUES[seed % HUES.length];
  const initials = esc(
    String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("")
  );
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},65%,38%)"/><stop offset="1" stop-color="hsl(${(h + 30) % 360},60%,14%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><text x="200" y="232" font-family="Arial,sans-serif" font-size="140" font-weight="700" fill="#fff" text-anchor="middle">${initials}</text></svg>`
  );
}

export function posterUrl(title, seed = 0) {
  const h = HUES[seed % HUES.length];
  const words = String(title).split(/\s+/);
  const lines = [];
  let cur = "";
  words.forEach((w) => {
    if ((cur + " " + w).trim().length > 13 && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  });
  if (cur) lines.push(cur);
  const startY = 225 - ((lines.length - 1) * 42) / 2;
  const text = lines
    .map((l, i) => `<text x="150" y="${startY + i * 42}" font-family="Georgia,serif" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${esc(l)}</text>`)
    .join("");
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},70%,32%)"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient></defs><rect width="300" height="450" fill="url(#g)"/>${text}<rect x="20" y="20" width="260" height="410" fill="none" stroke="rgba(255,255,255,.25)"/></svg>`
  );
}

// Wide (16:9) placeholder banner for news stories.
export function bannerUrl(title, seed = 0) {
  const h = HUES[seed % HUES.length];
  const words = String(title).split(/\s+/);
  const lines = [];
  let cur = "";
  words.forEach((w) => {
    if ((cur + " " + w).trim().length > 26 && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  });
  if (cur) lines.push(cur);
  const startY = 190 - ((lines.length - 1) * 30) / 2;
  const text = lines
    .slice(0, 3)
    .map((l, i) => `<text x="320" y="${startY + i * 30}" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">${esc(l)}</text>`)
    .join("");
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,32%)"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/>${text}</svg>`
  );
}

const STORY = {
  Casting: "Production houses are opening new casting calls this month. Actors with a complete portfolio and a clear photo are usually shortlisted first.\n\nOpen the Auditions page to see the roles that match your age, city and language, and apply with one tap.",
  Festival: "Organisers have shared the plans for the coming edition, with screenings planned across several venues.\n\nFilmmakers and actors can use the event to meet casting directors and show their latest work.",
  Industry: "Studios and agencies say demand for fresh faces is growing across regional languages.\n\nA complete profile with recent photos makes it easier for recruiters to find you when a requirement opens.",
  Guides: "Recruiters often decide in seconds, so the first photo and a short, clear bio matter most.\n\nKeep your details up to date, add your languages, and apply early when a new audition opens.",
  Awards: "The shortlist has been announced, with entries from several languages and cities.\n\nWinners will be announced at the closing ceremony.",
  Workshops: "The workshop is open to beginners and working actors, with a small batch size so everyone gets feedback.\n\nSeats are limited, so register early.",
  "Cinitimes updates": "Verified profiles now appear first in search results, so recruiters see them before other profiles.\n\nTo get verified, complete your profile and our team will review it.",
};

const CATEGORY_LABEL = { ACTOR: "actor", MODEL: "model", CHILD_ARTIST: "child artist", DUBBING_ARTIST: "dubbing artist" };

// [name, category, city, age, languages, verified, plan]
const ACTORS = [
  ["Aarav Menon", "ACTOR", "Chennai", 27, ["Tamil", "English", "Malayalam"], false, "FREE"], // demo actor
  ["Meera Iyer", "MODEL", "Chennai", 24, ["Tamil", "English"], true, "PREMIUM"],
  ["Rohan Kapoor", "ACTOR", "Mumbai", 31, ["Hindi", "English"], true, "PROFESSIONAL"],
  ["Ananya Reddy", "ACTOR", "Hyderabad", 26, ["Telugu", "Hindi", "English"], true, "BASIC"],
  ["Kabir Sharma", "MODEL", "Delhi", 29, ["Hindi", "English", "Punjabi"], false, "FREE"],
  ["Diya Nair", "CHILD_ARTIST", "Kochi", 9, ["Malayalam", "English"], true, "BASIC"],
  ["Vikram Rao", "DUBBING_ARTIST", "Bengaluru", 38, ["Kannada", "Telugu", "Hindi"], true, "PREMIUM"],
  ["Sana Khan", "ACTOR", "Mumbai", 28, ["Hindi", "Urdu", "English"], false, "FREE"],
  ["Karthik Subramanian", "ACTOR", "Chennai", 34, ["Tamil", "English"], true, "PROFESSIONAL"],
  ["Isha Patel", "MODEL", "Ahmedabad", 23, ["Gujarati", "Hindi", "English"], false, "FREE"],
  ["Arjun Pillai", "ACTOR", "Kochi", 30, ["Malayalam", "Tamil", "English"], true, "BASIC"],
  ["Tara Das", "CHILD_ARTIST", "Kolkata", 11, ["Bengali", "English"], false, "FREE"],
  ["Neha Joshi", "DUBBING_ARTIST", "Pune", 32, ["Marathi", "Hindi", "English"], true, "PREMIUM"],
  ["Rahul Verma", "ACTOR", "Delhi", 36, ["Hindi", "English"], false, "FREE"],
  ["Lakshmi Narayanan", "DUBBING_ARTIST", "Chennai", 41, ["Tamil", "Telugu"], true, "BASIC"],
  ["Zoya Ali", "MODEL", "Mumbai", 25, ["Hindi", "English"], true, "PREMIUM"],
  ["Nikhil Gowda", "ACTOR", "Bengaluru", 27, ["Kannada", "English", "Hindi"], false, "FREE"],
  ["Pooja Menon", "ACTOR", "Kochi", 29, ["Malayalam", "English"], true, "BASIC"],
  ["Samar Khanna", "ACTOR", "Delhi", 33, ["Hindi", "English"], false, "FREE"],
  ["Riya Thomas", "CHILD_ARTIST", "Chennai", 8, ["Tamil", "English", "Malayalam"], true, "FREE"],
  ["Dev Malhotra", "MODEL", "Delhi", 33, ["Hindi", "English"], false, "BASIC"],
  ["Harini Sekar", "ACTOR", "Chennai", 22, ["Tamil", "English"], false, "FREE"],
  ["Aditya Rao", "ACTOR", "Hyderabad", 35, ["Telugu", "English"], true, "PREMIUM"],
];

const slug = (name) => name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");

// [title, projectType, city, ageRange, ownerId, status, daysAgo]
const REQUIREMENTS = [
  ["Lead actor for a web series", "WEB_SERIES", "Chennai", "25-35", 2, "OPEN", 1],
  ["Child artist for a toy brand TVC", "TVC", "Mumbai", "6-10", 3, "OPEN", 2],
  ["Female model for a jewellery shoot", "PRINT_SHOOT", "Hyderabad", "20-28", 3, "OPEN", 3],
  ["Supporting actors for a short film", "SHORT_FILM", "Kochi", "30-45", 2, "OPEN", 4],
  ["Dubbing artist for an animated movie", "MOVIE", "Bengaluru", "25-45", 2, "OPEN", 5],
  ["Dancers and actors for a music video", "MUSIC_VIDEO", "Mumbai", "18-30", 3, "OPEN", 6],
  ["Father role in a family drama", "MOVIE", "Chennai", "40-55", 2, "OPEN", 7],
  ["Male model for a fashion catalogue", "PRINT_SHOOT", "Delhi", "22-32", 3, "OPEN", 8],
  ["Voice actors for an audio series", "WEB_SERIES", "Hyderabad", "20-40", 2, "OPEN", 9],
  ["Teen actors for a school drama", "WEB_SERIES", "Pune", "13-17", 3, "OPEN", 10],
  ["College students for a campus TVC", "TVC", "Chennai", "18-24", 2, "OPEN", 11],
  ["Villain role in an action film", "MOVIE", "Hyderabad", "30-45", 2, "OPEN", 12],
  ["Elderly actors for a short film", "SHORT_FILM", "Kolkata", "55-70", 3, "OPEN", 13],
  ["Newcomers for a romantic music video", "MUSIC_VIDEO", "Kochi", "20-28", 3, "OPEN", 14],
  ["Lead pair for a thriller", "MOVIE", "Mumbai", "25-35", 2, "PENDING", 0.5],
  ["Models for a festive saree campaign", "PRINT_SHOOT", "Chennai", "22-35", 2, "PENDING", 0.3],
  ["Kids for a biscuit TVC", "TVC", "Delhi", "5-9", 3, "PENDING", 0.2],
  ["Extras for a period film", "MOVIE", "Chennai", "18-60", 2, "CLOSED", 30],
  ["Anchor for a talent show", "WEB_SERIES", "Mumbai", "25-35", 3, "CLOSED", 40],
  ["Casting for an untitled project", "SHORT_FILM", "Pune", "20-30", 3, "REJECTED", 20],
];

// [requirementId, actorId, status]. Actor ids start at 4 (see users below).
const APPLICATIONS = [
  [1, 4, "APPLIED"], [1, 7, "SHORTLISTED"], [1, 25, "APPLIED"], [1, 20, "APPLIED"],
  [2, 9, "APPLIED"], [2, 23, "APPLIED"], [2, 15, "APPLIED"],
  [3, 5, "HIRED"], [3, 19, "APPLIED"], [3, 7, "APPLIED"],
  [4, 14, "APPLIED"], [4, 12, "REJECTED"],
  [5, 10, "APPLIED"], [5, 16, "SHORTLISTED"], [5, 18, "APPLIED"],
  [6, 19, "APPLIED"], [6, 8, "APPLIED"],
  [7, 12, "APPLIED"], [7, 14, "APPLIED"], [7, 17, "APPLIED"],
  [8, 8, "APPLIED"], [8, 24, "APPLIED"],
  [11, 25, "APPLIED"], [11, 4, "APPLIED"],
  [12, 6, "APPLIED"], [12, 26, "APPLIED"],
  [13, 17, "APPLIED"], [18, 12, "HIRED"],
];

const MOVIES = [ // [title, genre, language]
  ["Midnight Reel", "Thriller", "Hindi"],
  ["Monsoon Lights", "Romance", "Tamil"],
  ["The Last Frame", "Drama", "English"],
  ["Silver Screen Dreams", "Drama", "Malayalam"],
  ["Harbour Road", "Action", "Telugu"],
  ["Paper Boats", "Family", "Kannada"],
  ["Second Take", "Comedy", "Hindi"],
  ["Golden Hour", "Romance", "English"],
];

const NEWS = [
  ["Casting calls open for three new web series", "Casting"],
  ["Chennai film festival announces its 2027 line-up", "Festival"],
  ["Child artists in demand for the festive ad season", "Industry"],
  ["How to build a portfolio that gets noticed", "Guides"],
  ["Dubbing studios expand in Hyderabad", "Industry"],
  ["New short film fund opens for first-time directors", "Industry"],
  ["Music video shoots return to the Kochi backwaters", "Industry"],
  ["Five audition tips from casting directors", "Guides"],
  ["Regional cinema sees a busy release month", "Industry"],
  ["Verified profiles get priority in search", "Cinitimes updates"],
  ["Print shoots: what recruiters look for in a portfolio", "Guides"],
  ["Award nominations announced for regional short films", "Awards"],
  ["Voice acting workshop opens in Bengaluru", "Workshops"],
  ["Studios plan more TVC shoots in Mumbai next quarter", "Industry"],
];

const PROJECTS = [
  ["Monsoon Diaries", "Casting", "Web series with eight episodes, shot in Chennai."],
  ["The Last Frame", "Pre-production", "Feature film looking for supporting cast."],
  ["Neon Streets", "Shooting", "Music video with a young ensemble cast."],
  ["Little Stars", "Casting", "Children's TVC series for a food brand."],
  ["Echo Room", "Post-production", "Short film, now in editing."],
  ["Coastal Lights", "Pre-production", "Drama set in Kochi, script locked."],
];

const PLANS = [
  { code: "FREE", name: "Free", pricePerMonth: 0, features: ["Basic portfolio", "Apply to 3 auditions a month", "Standard listing"] },
  { code: "BASIC", name: "Basic", pricePerMonth: 199, features: ["Everything in Free", "Apply to 10 auditions a month", "Photo gallery"] },
  { code: "PREMIUM", name: "Premium", pricePerMonth: 499, features: ["Everything in Basic", "Unlimited applications", "Showreel upload", "Priority listing"] },
  { code: "PROFESSIONAL", name: "Professional", pricePerMonth: 999, features: ["Everything in Premium", "Featured on Home", "Faster verification"] },
];

export function buildSeed() {
  let userId = 1;
  let mediaId = 1;
  const users = [];

  const base = (name, email, password, role, city) => ({
    id: userId++, name, email, password, role, city, verified: role !== "ACTOR", plan: "FREE",
  });

  users.push(base("Cinitimes Admin", "admin@cinitimes.com", "admin123", "ADMIN", "Chennai"));
  users.push(base("Sunrise Studios", "recruiter@cinitimes.com", "recruiter123", "RECRUITER", "Mumbai"));
  users.push(base("Frame Factory Ads", "hello@framefactory.in", "recruiter123", "RECRUITER", "Delhi"));

  ACTORS.forEach(([name, category, city, age, languages, verified, plan], i) => {
    const u = base(name, i === 0 ? "actor@cinitimes.com" : `${slug(name)}@example.com`, "actor123", "ACTOR", city);
    Object.assign(u, {
      category,
      age,
      languages,
      verified,
      plan,
      bio: `${name} is a ${CATEGORY_LABEL[category]} based in ${city}. Works in ${languages.join(", ")}.`,
      photoUrl: avatarUrl(name, i),
      media: [
        { id: mediaId++, type: "PHOTO", url: avatarUrl(name, i + 1) },
        { id: mediaId++, type: "PHOTO", url: avatarUrl(name, i + 2) },
        { id: mediaId++, type: "PHOTO", url: avatarUrl(name, i + 3) },
        ...(plan !== "FREE" ? [{ id: mediaId++, type: "REEL", url: `https://example.com/reels/${u.id}.mp4` }] : []),
      ],
    });
    users.push(u);
  });

  const requirements = REQUIREMENTS.map(([title, projectType, city, ageRange, ownerId, status, ago], i) => ({
    id: i + 1, title, projectType, city, ageRange, ownerId, status, createdAt: daysAgo(ago), description: "",
  }));

  const applications = APPLICATIONS.map(([requirementId, actorId, status], i) => ({
    id: i + 1, requirementId, actorId, status, appliedAt: daysAgo(Math.max(0.1, 10 - i * 0.3)),
  }));

  const news = NEWS.map(([headline, category], i) => ({
    id: NEWS.length - i,
    headline,
    category,
    publishedAt: daysAgo(i * 1.5 + 0.2),
    body: STORY[category] || "",
    imageUrl: i % 3 === 0 ? bannerUrl(headline, i) : null,
    videoUrl: null,
  }));

  return {
    users,
    requirements,
    applications,
    news,
    movies: MOVIES.map(([title, genre, language], i) => ({ id: i + 1, title, genre, language, posterUrl: posterUrl(title, i), trailerUrl: null })),
    projects: PROJECTS.map(([title, stage, note], i) => ({ id: i + 1, title, stage, note })),
    plans: PLANS.map((p) => ({ ...p, features: [...p.features] })),
    shortlists: { 2: [6, 10, 12], 3: [9, 19] }, // recruiterId -> actorIds
    counters: { user: userId, requirement: requirements.length + 1, application: applications.length + 1, news: NEWS.length + 1, media: mediaId },
  };
}
