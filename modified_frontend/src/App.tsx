import { useState } from "react";
import { Header } from "./components/Header";
import { Home } from "./components/Home";
import { CVAnalyzer } from "./components/CVAnalyzer";
import { CVGenerator } from "./components/CVGenerator";
import { VirtualInterview } from "./components/VirtualInterview";
import { Network } from "./components/Network";
import { ViewProfile } from "./components/ViewProfile";
import { Messages } from "./components/Messages";
import { PersonalProfile } from "./components/PersonalProfile";
import { CompanyProfile } from "./components/CompanyProfile";
import { EditProfile } from "./components/EditProfile";
import { Dashboard } from "./components/Dashboard";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Contact } from "./components/Contact";
import { About } from "./components/About";

export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState<"personal" | "business">("personal"); // Track user type

  // Handle navigation
  const handleNavigate = (section: string) => {
    // Handle logout
    if (section === "logout") {
      setIsAuthenticated(false);
      setUserType("personal");
      setActiveSection("home");
      return;
    }
    setActiveSection(section);
  };

  // Handle successful login/signup
  const handleAuth = (section: string = "home", type?: "personal" | "business") => {
    setIsAuthenticated(true);
    if (type) setUserType(type);
    setActiveSection(section);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "home":
        return <Home onNavigate={handleNavigate} />;
      case "cv-analyzer":
        return <CVAnalyzer isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "cv-generator":
        return <CVGenerator isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "virtual-interview":
        return <VirtualInterview isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "network":
        return <Network isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "view-profile":
        return <ViewProfile isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "messages":
        return <Messages isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "personal-profile":
        return <PersonalProfile isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "company-profile":
        return <CompanyProfile isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "edit-profile":
        return <EditProfile isAuthenticated={isAuthenticated} userType={userType} onNavigate={handleNavigate} />;
      case "dashboard":
        return <Dashboard isAuthenticated={isAuthenticated} onNavigate={handleNavigate} />;
      case "login":
        return <Login onNavigate={handleNavigate} onAuth={handleAuth} />;
      case "signup":
        return <Signup onNavigate={handleNavigate} onAuth={handleAuth} />;
      case "contact":
        return <Contact />;
      case "about":
        return <About onNavigate={handleNavigate} />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header 
        activeSection={activeSection} 
        onNavigate={handleNavigate} 
        isAuthenticated={isAuthenticated}
        userType={userType}
      />
      <main>{renderSection()}</main>
      <footer className="border-t bg-gray-50 py-12">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8">
              <div>
                <h3 className="mb-4">Jobify</h3>
                <p className="text-sm text-gray-600">
                  Transform your recruitment journey with AI-powered tools and insights.
                </p>
              </div>
            <div>
              <h4 className="mb-4">For Job Seekers</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>CV Analyzer</li>
                <li>CV Generator</li>
                <li>Virtual Interview</li>
                <li>Network</li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4">For Recruiters</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>Dashboard</li>
                <li>AI Test Platform</li>
                <li>Interview Tools</li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <button onClick={() => handleNavigate("about")} className="hover:text-green-600">
                    About Us
                  </button>
                </li>
                <li>Careers</li>
                <li>
                  <button onClick={() => handleNavigate("contact")} className="hover:text-green-600">
                    Contact
                  </button>
                </li>
                <li>Privacy Policy</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-gray-600">
            © 2024 Jobify. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}