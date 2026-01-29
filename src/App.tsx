import { useState, useEffect, useRef } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "./components/ui/Sidebar";
import Dashboard from "./components/pages/Dashboard";
import CustomerManagement from "./components/pages/CustomerManagement";
import EmployeeDirectory from "./components/pages/EmployeeDirectory";
import AppointmentScheduler from "./components/pages/AppointmentScheduler";
import CommunicationHub from "./components/pages/CommunicationHub";
import CustomerFeedback from "./components/pages/CustomerFeedback";
import Reports from "./components/pages/Reports";
import Settings from "./components/pages/Settings";
import BillingScreen from "./components/pages/BillingScreen";
import ActiveRepairs from "./components/pages/Active-repairs";
import Proformas from "./components/pages/ProformaList";
import VehicleSearchScreen from "./components/pages/VehicleSearchScreen";
import StockManagement from "./components/pages/StockManagement";
import ErrorBoundary from "./components/pages/ErrorBoundary";
import Login from "./components/pages/auth/login/LoginForm";
import Index from "./components/pages/auth/login/inital"; // landing page
import { Sun, Moon, User, LogOut, ChevronDown, Settings as SettingsIcon } from 'lucide-react';
import MarketingPage from "./components/pages/MarketingPage";

function AppContent() {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const popupRef = useRef(null);

  // Apply theme
  useEffect(() => {
    if (theme === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Check auth
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn && location.pathname !== "/" && location.pathname !== "/login") {
      navigate("/");
    }
  }, [location.pathname, navigate]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowProfilePopup(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleTheme = () => setTheme(prev => prev === "light" ? "dark" : "light");

  const ProfilePopup = () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    
    return (
      <div 
        ref={popupRef}
        className="absolute right-4 top-16 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold">
              {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
            </div>
            <div className="ml-3">
              <p className="font-semibold text-gray-900 dark:text-white">{user.name || "User Name"}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user.email || "user@example.com"}</p>
            </div>
          </div>
        </div>
        
        <div className="py-2">
          <button 
            onClick={() => {
              setShowProfilePopup(false);
              setCurrentPage("profile");
            }}
            className="w-full flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <User className="w-4 h-4 mr-3" />
            View Profile
          </button>
          
          <button 
            onClick={() => {
              setShowProfilePopup(false);
              setCurrentPage("settings");
            }}
            className="w-full flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <SettingsIcon className="w-4 h-4 mr-3" />
            Settings
          </button>
        </div>
        
        <div className="py-2 border-t border-gray-200 dark:border-gray-700">
          <button 
            onClick={() => {
              localStorage.removeItem("user");
              localStorage.removeItem("isLoggedIn");
              navigate("/");
            }}
            className="w-full flex items-center px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Logout
          </button>
        </div>
      </div>
    );
  };

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const renderPage = () => {
    if (!isLoggedIn) return <Login />;
    
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    switch (currentPage) {
      case "dashboard": return <Dashboard />;
      case "active-repairs": return <ActiveRepairs />;
      case "customers": return <CustomerManagement />;
      case "employees": return <EmployeeDirectory />;
      case "proformas": return <Proformas />;  
      case "stock": return <ErrorBoundary><StockManagement /></ErrorBoundary>;
      case "awaiting-bills": return <BillingScreen />;
      case "appointments": return <AppointmentScheduler />;
      case "communication": return <CommunicationHub />;
      case "feedback": return <CustomerFeedback />;
      case "reports": return <Reports />;
      case "settings": return <Settings />;
      case "search": return <VehicleSearchScreen />;
      case "marketing": return <MarketingPage />;
      case "profile": return (
        <div className="max-w-4xl mx-auto p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">User Profile</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage your account information and preferences</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
                {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-12 h-12" />}
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name || "User Name"}</h2>
                <p className="text-gray-600 dark:text-gray-400">{user.role || "Staff Member"}</p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                  <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg transition-all duration-300">
                    Edit Profile
                  </button>
                  <button className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition-all duration-300">
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Personal Information</h3>
                  <div className="space-y-3">
                    <div className="flex">
                      <span className="w-32 text-gray-500 dark:text-gray-400">Full Name:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user.name || "N/A"}</span>
                    </div>
                    <div className="flex">
                      <span className="w-32 text-gray-500 dark:text-gray-400">Email:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user.email || "N/A"}</span>
                    </div>
                    <div className="flex">
                      <span className="w-32 text-gray-500 dark:text-gray-400">Phone:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user.phone || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Work Information</h3>
                  <div className="space-y-3">
                    <div className="flex">
                      <span className="w-32 text-gray-500 dark:text-gray-400">Department:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user.department || "N/A"}</span>
                    </div>
                    <div className="flex">
                      <span className="w-32 text-gray-500 dark:text-gray-400">Role:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user.role || "N/A"}</span>
                    </div>
                    <div className="flex">
                      <span className="w-32 text-gray-500 dark:text-gray-400">Employee ID:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user.employeeId || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
      default: return <Dashboard />;
    }
  };

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-200">
      {isLoggedIn && <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />}
      <div className={`flex-1 ${isLoggedIn ? 'ml-64' : 'ml-0'} overflow-auto p-4 transition-all duration-300`}>
        {isLoggedIn && (
          <div className="flex items-center justify-end gap-3 mb-6 relative">
            <button onClick={toggleTheme} className="p-2.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600">
              {theme === "light" ? <Moon className="w-5 h-5"/> : <Sun className="w-5 h-5"/>}
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowProfilePopup(!showProfilePopup)}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                  {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${showProfilePopup ? 'rotate-180' : ''}`} />
              </button>
              {showProfilePopup && <ProfilePopup />}
            </div>
          </div>
        )}
        <ErrorBoundary>{renderPage()}</ErrorBoundary>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Landing page */}
      <Route path="/" element={<Index />} />
      {/* Login page */}
      <Route path="/login" element={<Login />} />
      {/* Main App pages */}
      <Route path="/*" element={<AppContent />} />
    </Routes>
  );
}