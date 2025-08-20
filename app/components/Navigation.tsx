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
import { LuCalendar, LuMenu, LuX, LuChevronDown, LuFileText, LuClock, LuZap, LuUsers, LuScale } from "react-icons/lu";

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

  // Hide navigation on onboarding pages
  if (currentPath?.startsWith('/onboarding')) {
    return null;
  }

  const navItems = [
    {
      path: "/calendar",
      label: "Calendar",
      icon: LuCalendar,
    },
    {
      path: "/weight",
      label: "Weight",
      icon: LuScale,
    },
  ];

  const dropdownItems = [
    {
      path: "/plans",
      label: "Plans",
      icon: LuFileText,
    },
    {
      path: "/workout-sessions",
      label: "Sessions",
      icon: LuClock,
    },
    {
      path: "/exercises",
      label: "Exercises",
      icon: LuZap,
    },
  ];

  const separatedDropdownItems = [
    {
      path: "/users",
      label: "Users",
      icon: LuUsers,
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
            <div className="flex items-center gap-3">
              <SignedOut>
                <SignInButton />
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Toggle navigation menu"
              >
                {isOpen ? (
                  <LuX className="w-6 h-6" />
                ) : (
                  <LuMenu className="w-6 h-6" />
                )}
              </button>
            </div>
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
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.label}
                </a>
              ))}
              {userRole === "admin" && (
                <>
                  {dropdownItems.map((item) => (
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
                      <item.icon className="w-5 h-5 mr-3" />
                      {item.label}
                    </a>
                  ))}
                  
                  {/* Separator */}
                  <div className="mx-3 my-2 border-t border-white/20"></div>
                  
                  {separatedDropdownItems.map((item) => (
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
                      <item.icon className="w-5 h-5 mr-3" />
                      {item.label}
                    </a>
                  ))}
                </>
              )}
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
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <SignedOut>
                <SignInButton />
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
              
              {/* Admin Dropdown Menu - Only show for admin users */}
              {userRole === "admin" && (
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <LuMenu className="w-4 h-4 mr-2" />
                    Admin
                    <LuChevronDown className="w-4 h-4 ml-1" />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-900 rounded-lg shadow-2xl border border-white/20 z-50">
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
                            <item.icon className="w-4 h-4 mr-2" />
                            {item.label}
                          </a>
                        ))}
                        
                        {/* Separator */}
                        <div className="mx-2 my-1 border-t border-white/20"></div>
                        
                        {separatedDropdownItems.map((item) => (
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
                            <item.icon className="w-4 h-4 mr-2" />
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