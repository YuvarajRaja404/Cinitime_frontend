import { NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

const HOME = { label: "Home", to: "/", end: true };
const EXPLORE = { label: "Explore actors", to: "/explore" };
const NEWS = { label: "Cine news", to: "/news" };
const AUDITIONS = { label: "Auditions", to: "/auditions" };
const PLANS = { label: "Plans and payment", to: "/plans" };

// Guest links to /profile and /post are protected routes, so a guest lands on
// /login with the benefits message and returns to the page they wanted.
const MENUS = {
  GUEST: [
    HOME,
    EXPLORE,
    NEWS,
    AUDITIONS,
    { label: "Create your portfolio", to: "/profile" },
    { label: "Recruit actors", to: "/post" },
    { label: "Log in", to: "/login" },
    { label: "Create account", to: "/register" },
  ],
  ACTOR: [HOME, EXPLORE, NEWS, AUDITIONS, { label: "My profile", to: "/profile" }, PLANS],
  RECRUITER: [
    HOME,
    EXPLORE,
    NEWS,
    { label: "Post requirement", to: "/post" },
    { label: "Shortlist", to: "/shortlist" },
    { label: "My requirements", to: "/my-requirements" },
  ],
  ADMIN: [
    HOME,
    { label: "Admin dashboard", to: "/admin", end: true },
    { label: "Manage users", to: "/admin/users" },
    { label: "Moderate requirements", to: "/admin/requirements" },
    { label: "Manage movies", to: "/admin/movies" },
    { label: "Publish news", to: "/admin/news" },
    PLANS,
  ],
};

export default function SideMenu({ open, onClose, theme, onToggleTheme }) {
  const { user } = useAuth();
  const location = useLocation();
  const items = MENUS[user?.role] || MENUS.GUEST;

  // "Log in" from a public page brings the visitor back to it afterwards.
  const onAuthPage = location.pathname === "/login" || location.pathname === "/register";
  const loginState = onAuthPage
    ? undefined
    : { from: { pathname: location.pathname, search: location.search, hash: location.hash } };

  return (
    <aside
      id="side-menu"
      className={`app-sidebar ${open ? "is-open" : ""}`}
      aria-label="Main menu"
    >
      <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
        <Logo onClick={onClose} />
        <button type="button" className="btn btn-outline-secondary border-0 d-lg-none" onClick={onClose} aria-label="Close menu">
          <span aria-hidden="true" style={{ fontSize: "1.4rem", lineHeight: 1 }}>&times;</span>
        </button>
      </div>

      <nav className="side-nav flex-grow-1 p-2" aria-label="Primary">
        {items.map((item) => (
          <NavLink
            key={item.to + item.label}
            to={item.to}
            end={item.end}
            state={item.to === "/login" ? loginState : undefined}
            className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
            onClick={onClose}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-top">
        <button type="button" className="btn btn-outline-secondary w-100" onClick={onToggleTheme} aria-pressed={theme === "dark"}>
          {theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        </button>
      </div>
    </aside>
  );
}
