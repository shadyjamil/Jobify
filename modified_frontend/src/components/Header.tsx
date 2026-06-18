import { useState } from "react";
import { Menu, X, User, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { Logo } from "./Logo";

interface HeaderProps {
  activeSection: string;
  onNavigate: (section: string) => void;
  isAuthenticated: boolean;
  userType?: "personal" | "business";
}

export function Header({ activeSection, onNavigate, isAuthenticated, userType = "personal" }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("home")}>
            <Logo className="h-10 w-10 text-green-600" />
            <span className="text-xl">Jobify</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => onNavigate("home")}
              className={`text-sm transition-colors hover:text-green-600 ${
                activeSection === "home" ? "text-green-600" : "text-gray-600"
              }`}
            >
              Home
            </button>
            
            <button
              onClick={() => onNavigate("cv-analyzer")}
              className={`text-sm transition-colors hover:text-green-600 ${
                activeSection === "cv-analyzer" ? "text-green-600" : "text-gray-600"
              }`}
            >
              CV Analyzer
            </button>

            {/* Hide CV Generator for business accounts */}
            {userType !== "business" && (
              <button
                onClick={() => onNavigate("cv-generator")}
                className={`text-sm transition-colors hover:text-green-600 ${
                  activeSection === "cv-generator" ? "text-green-600" : "text-gray-600"
                }`}
              >
                CV Generator
              </button>
            )}

            {/* Hide AI Interview for business accounts */}
            {userType !== "business" && (
              <button
                onClick={() => onNavigate("virtual-interview")}
                className={`text-sm transition-colors hover:text-green-600 ${
                  activeSection === "virtual-interview" ? "text-green-600" : "text-gray-600"
                }`}
              >
                AI Interview
              </button>
            )}

            <button
              onClick={() => onNavigate("network")}
              className={`text-sm transition-colors hover:text-green-600 ${
                activeSection === "network" ? "text-green-600" : "text-gray-600"
              }`}
            >
              Network
            </button>

            {/* Hide Dashboard for personal accounts */}
            {userType !== "personal" && (
              <button
                onClick={() => onNavigate("dashboard")}
                className={`text-sm transition-colors hover:text-green-600 ${
                  activeSection === "dashboard" ? "text-green-600" : "text-gray-600"
                }`}
              >
                Dashboard
              </button>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && (
              <>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => onNavigate(userType === "business" ? "company-profile" : "personal-profile")}
                  className={`${(activeSection === "personal-profile" || activeSection === "company-profile") ? "text-green-600" : ""}`}
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    // Logout logic - will be handled in App.tsx
                    onNavigate("logout");
                  }}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            )}
            {!isAuthenticated && (
              <>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => onNavigate("login")}
                  className={activeSection === "login" ? "text-green-600" : ""}
                >
                  Login
                </Button>
                <Button 
                  size="sm" 
                  className="bg-green-600 hover:bg-green-700" 
                  onClick={() => onNavigate("signup")}
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4">
            <nav className="flex flex-col gap-4">
              <button
                onClick={() => {
                  onNavigate("home");
                  setMobileMenuOpen(false);
                }}
                className={`text-left text-sm transition-colors hover:text-green-600 ${
                  activeSection === "home" ? "text-green-600" : "text-gray-600"
                }`}
              >
                Home
              </button>
              
              <button
                onClick={() => {
                  onNavigate("cv-analyzer");
                  setMobileMenuOpen(false);
                }}
                className={`text-left text-sm transition-colors hover:text-green-600 ${
                  activeSection === "cv-analyzer" ? "text-green-600" : "text-gray-600"
                }`}
              >
                CV Analyzer
              </button>

              {/* Hide CV Generator for business accounts */}
              {userType !== "business" && (
                <button
                  onClick={() => {
                    onNavigate("cv-generator");
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left text-sm transition-colors hover:text-green-600 ${
                    activeSection === "cv-generator" ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  CV Generator
                </button>
              )}

              {/* Hide AI Interview for business accounts */}
              {userType !== "business" && (
                <button
                  onClick={() => {
                    onNavigate("virtual-interview");
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left text-sm transition-colors hover:text-green-600 ${
                    activeSection === "virtual-interview" ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  AI Interview
                </button>
              )}

              <button
                onClick={() => {
                  onNavigate("network");
                  setMobileMenuOpen(false);
                }}
                className={`text-left text-sm transition-colors hover:text-green-600 ${
                  activeSection === "network" ? "text-green-600" : "text-gray-600"
                }`}
              >
                Network
              </button>

              {/* Hide Dashboard for personal accounts */}
              {userType !== "personal" && (
                <button
                  onClick={() => {
                    onNavigate("dashboard");
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left text-sm transition-colors hover:text-green-600 ${
                    activeSection === "dashboard" ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  Dashboard
                </button>
              )}

              <div className="flex flex-col gap-2 pt-4 border-t">
                {isAuthenticated ? (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => {
                        onNavigate(userType === "business" ? "company-profile" : "personal-profile");
                        setMobileMenuOpen(false);
                      }}
                    >
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => {
                        // Logout logic - will be handled in App.tsx
                        onNavigate("logout");
                        setMobileMenuOpen(false);
                      }}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => {
                      onNavigate("login");
                      setMobileMenuOpen(false);
                    }}>
                      Login
                    </Button>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => {
                      onNavigate("signup");
                      setMobileMenuOpen(false);
                    }}>
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}