import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Button } from "../ui/button";
import { useAuth } from "@/context/auth";

const NAV_LINKS = [
  { path: "/dashboard", label: "Home" },
  { path: "/support", label: "Support" },
  { path: "/letters", label: "Letters" },
  { path: "/applications", label: "Applications" },
  { path: "/academics", label: "Academics" },
];

export default function CommonLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, logout, user } = useAuth();

  async function onlogout() {
    await logout();
    navigate("/login");
  }

  const isLoggedIn = !loading && user;

  return (
    <div className="min-h-screen bg-white">
      {/* Clean minimal header */}
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link to={isLoggedIn ? "/dashboard" : "/"}>
              <span className="font-serif-display text-lg tracking-tight text-neutral-900">
                Support Planner
              </span>
            </Link>

            {/* Navigation links */}
            {isLoggedIn && (
              <nav className="hidden items-center gap-1 md:flex">
                {NAV_LINKS.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                        isActive
                          ? "bg-neutral-900 text-white"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <Button
                onClick={onlogout}
                variant="ghost"
                className="cursor-pointer text-xs font-medium uppercase tracking-widest text-neutral-700 hover:text-neutral-900"
              >
                Logout
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
