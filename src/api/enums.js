// Enum values copied from docs/API_CONTRACT.md. Labels are only for display.

export const ROLES = ["ACTOR", "RECRUITER", "ADMIN"];

export const CATEGORIES = ["ACTOR", "MODEL", "CHILD_ARTIST", "DUBBING_ARTIST"];
export const CATEGORY_LABELS = {
  ACTOR: "Actor",
  MODEL: "Model",
  CHILD_ARTIST: "Child artist",
  DUBBING_ARTIST: "Dubbing artist",
};

export const PROJECT_TYPES = ["TVC", "WEB_SERIES", "MOVIE", "SHORT_FILM", "MUSIC_VIDEO", "PRINT_SHOOT"];
export const PROJECT_TYPE_LABELS = {
  TVC: "TVC",
  WEB_SERIES: "Web series",
  MOVIE: "Movie",
  SHORT_FILM: "Short film",
  MUSIC_VIDEO: "Music video",
  PRINT_SHOOT: "Print shoot",
};

export const REQUIREMENT_STATUSES = ["PENDING", "OPEN", "CLOSED", "REJECTED"];
export const REQUIREMENT_STATUS_LABELS = {
  PENDING: "Pending approval",
  OPEN: "Open",
  CLOSED: "Closed",
  REJECTED: "Rejected",
};

export const APPLICATION_STATUSES = ["APPLIED", "SHORTLISTED", "REJECTED", "HIRED"];
export const APPLICATION_STATUS_LABELS = {
  APPLIED: "Applied",
  SHORTLISTED: "Shortlisted",
  REJECTED: "Rejected",
  HIRED: "Hired",
};

export const PLAN_CODES = ["FREE", "BASIC", "PREMIUM", "PROFESSIONAL"];

// Statuses an admin may set (PATCH /admin/requirements/{id}/status).
export const ADMIN_SETTABLE_STATUSES = ["OPEN", "REJECTED", "CLOSED"];

export const ROLE_LABELS = { ACTOR: "Actor", RECRUITER: "Recruiter", ADMIN: "Admin" };
