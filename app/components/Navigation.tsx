import {
  SignedIn,
  SignedOut,
  SignInButton,
  useAuth,
  UserButton,
  useUser,
} from "node_modules/@clerk/react-router/dist/client/ReactRouterClerkProvider";
import { useState } from "react";
import { Link } from "react-router";

interface NavigationProps {
  currentPath?: string;
}

const useUserRole = () => {
  const { user } = useUser();
  const auth = useAuth();
  return (
    auth?.sessionClaims?.metadata?.role || user?.publicMetadata?.role || "guest"
  );
};

export default function Navigation({ currentPath }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const userRole = useUserRole();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const navItems = [
    {
      path: "/calendar",
      label: "Calendar",
      icon: "M8 7V3a2 2 0 012-2h2a2 2 0 012 2v4m-6 8a5 5 0 1010 0v-8a5 5 0 00-10 0v8z",
    },
    {
      path: "/workout-sessions",
      label: "Sessions",
      icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    },
  ];

  const dropdownItems = [
    {
      path: "/plans",
      label: "Plans",
      icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
    },
    {
      path: "/exercises",
      label: "Exercises",
      icon: "M13 10V3L4 14h7v7l9-11h-7z",
    },
  ];

  const isActiveRoute = (path: string) => {
    return currentPath?.startsWith(path);
  };

  return (
    <>
      {/* Mobile Navigation */}
      <nav className="glass-card-light border-b border-white/20 sticky top-0 z-50 md:hidden">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {userRole === "admin" ? (
                <a 
                  href="/"
                  className="text-lg font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent hover:from-indigo-100 hover:to-slate-100 transition-all"
                >
                  Exercise Tracker
                </a>
              ) : (
                <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                  Exercise Tracker
                </h1>
              )}
              <SignedOut>
                <SignInButton />
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Toggle navigation menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="border-t border-white/20 bg-gradient-to-b from-white/5 to-white/10 backdrop-blur-xl">
            <div className="px-4 py-2 space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActiveRoute(item.path)
                      ? "bg-gradient-to-r from-indigo-500/20 to-slate-500/20 text-indigo-200 border border-indigo-400/30"
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={item.icon}
                    />
                  </svg>
                  {item.label}
                </a>
              ))}
              {userRole === "admin" &&
                dropdownItems.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                      isActiveRoute(item.path)
                        ? "bg-gradient-to-r from-indigo-500/20 to-slate-500/20 text-indigo-200 border border-indigo-400/30"
                        : "text-gray-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <svg
                      className="w-5 h-5 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={item.icon}
                      />
                    </svg>
                    {item.label}
                  </a>
                ))}
            </div>
          </div>
        )}
      </nav>

      {/* Desktop Navigation */}
      <nav className="hidden md:block glass-card-light border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              {userRole === "admin" ? (
                <a 
                  href="/"
                  className="text-xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mr-8 hover:from-indigo-100 hover:to-slate-100 transition-all"
                >
                  Exercise Tracker
                </a>
              ) : (
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mr-8">
                  Exercise Tracker
                </h1>
              )}
              <SignedOut>
                <SignInButton />
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
              <div className="flex space-x-1">
                {navItems.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActiveRoute(item.path)
                        ? "bg-gradient-to-r from-indigo-500/20 to-slate-500/20 text-indigo-200 border border-indigo-400/30"
                        : "text-gray-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={item.icon}
                      />
                    </svg>
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Admin Dropdown Menu - Only show for admin users */}
            {userRole === "admin" && (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                  Admin
                  <svg
                    className="w-4 h-4 ml-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 glass-card rounded-lg shadow-2xl border border-white/20 z-50">
                    <div className="py-1">
                      {dropdownItems.map((item) => (
                        <a
                          key={item.path}
                          href={item.path}
                          onClick={() => setIsDropdownOpen(false)}
                          className={`flex items-center px-4 py-2 text-sm font-medium transition-colors ${
                            isActiveRoute(item.path)
                              ? "bg-gradient-to-r from-indigo-500/20 to-slate-500/20 text-indigo-200"
                              : "text-gray-300 hover:text-white hover:bg-white/10"
                          }`}
                        >
                          <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d={item.icon}
                            />
                          </svg>
                          {item.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-25 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Desktop Dropdown Overlay */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-40 hidden md:block"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}
    </>
  );
}
