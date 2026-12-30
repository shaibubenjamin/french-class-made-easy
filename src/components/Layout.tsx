import type { ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../lib/session.tsx";

const PRACTICE_PATHS = ["/practice", "/listen", "/review", "/exam", "/sounds"];

export default function Layout({ children }: { children: ReactNode }) {
  const { session, me, signOut } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ready = Boolean(me?.profile.onboarded && me.profile.current_level);
  const inPractice = PRACTICE_PATHS.some((p) => pathname.startsWith(p));
  const inLessons = pathname.startsWith("/lesson");

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container">
          <Link to={session ? "/dashboard" : "/"} className="brand" aria-label="Parlons home">
            Parlons<span>.</span>
          </Link>
          {session && (
            <nav className="nav" aria-label="Main">
              {ready && <NavLink to="/dashboard">Today</NavLink>}
              <NavLink to="/plan">Plan</NavLink>
              {ready && (
                <NavLink to="/lessons" className={inLessons ? "active" : undefined}>
                  Lessons
                </NavLink>
              )}
              <NavLink to="/practice" className={inPractice ? "active" : undefined}>
                Practice
              </NavLink>
              <span className="nav-tools">
                {me?.profile.is_admin && <NavLink to="/admin" title="Admin">Admin</NavLink>}
                <NavLink to="/settings" className="nav-icon" aria-label="Settings" title="Settings">
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </NavLink>
                <a
                  href="/"
                  className="nav-quiet"
                  onClick={async (e) => {
                    e.preventDefault();
                    await signOut();
                    navigate("/");
                  }}
                >
                  Sign out
                </a>
              </span>
            </nav>
          )}
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="container row spread">
          <span>© {new Date().getFullYear()} Parlons · Learn French, a little every day.</span>
          <Link to="/privacy">Privacy</Link>
        </div>
      </footer>
    </>
  );
}
