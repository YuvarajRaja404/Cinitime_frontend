// Single source of truth for which roles may open which protected route.
// App.jsx uses it to guard routes, and the login page uses it to decide where to send people after login.
export const ACCESS = {
  "/profile": ["ACTOR"],
  "/plans": ["ACTOR", "ADMIN"],
  "/post": ["RECRUITER"],
  "/shortlist": ["RECRUITER"],
  "/my-requirements": ["RECRUITER"],
  "/admin": ["ADMIN"],
  "/admin/users": ["ADMIN"],
  "/admin/requirements": ["ADMIN"],
  "/admin/news": ["ADMIN"],
  "/admin/movies": ["ADMIN"],
};

const normalise = (path) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

// Public paths are open to every role.
export function canOpen(role, pathname) {
  const roles = ACCESS[normalise(pathname)];
  return !roles || roles.includes(role);
}
