import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo.jsx";
import SideMenu from "./SideMenu.jsx";
import Footer from "./Footer.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useToast } from "./Toast.jsx";

const THEME_KEY = "cinitimes_theme";

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(readTheme);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Theme through Bootstrap's data-bs-theme on <html>.
  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage can be blocked; the theme still works for this visit */
    }
  }, [theme]);

  // Close the drawer on route change.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Scroll to top on a new page. Hash links (policies) are handled by their page.
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  // Escape closes the drawer; page scroll is locked while it is open (below lg only matters).
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  // If the window grows to desktop while the drawer is open, close it.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 992px)");
    const onChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const onLogout = () => {
    logout();
    closeMenu();
    navigate("/");
    showToast("You are logged out");
  };

  // "Log in" from a public page brings the visitor back to it afterwards.
  const onAuthPage = location.pathname === "/login" || location.pathname === "/register";
  const loginState = onAuthPage ? undefined : { from: { pathname: location.pathname, search: location.search, hash: location.hash } };

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const roleLabel = user ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : null;

  return (
    <>
      <SideMenu open={menuOpen} onClose={closeMenu} theme={theme} onToggleTheme={toggleTheme} />
      {menuOpen && <button type="button" className="app-backdrop d-lg-none" aria-label="Close menu" onClick={closeMenu} />}

      <div className="app-main">
        <header className="app-topbar d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary border-0 d-lg-none"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="side-menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <div className="d-lg-none">
            <Logo />
          </div>

          <div className="ms-auto d-flex align-items-center gap-2">
            {user && (
              <div className="text-end lh-sm">
                <div className="fw-semibold text-truncate topbar-name">{user.name}</div>
                <span className="badge text-bg-primary d-none d-sm-inline-block">{roleLabel}</span>
              </div>
            )}
            {user ? (
              <button type="button" className="btn btn-outline-primary btn-sm text-nowrap" onClick={onLogout}>
                Log out
              </button>
            ) : (
              <Link to="/login" state={loginState} className="btn btn-primary btn-sm text-nowrap">
                Log in
              </Link>
            )}
          </div>
        </header>

        <main className="app-content py-3 py-md-4">
          <Outlet />
        </main>

        <Footer />
      </div>
    </>
  );
}
