import React from "react";
import {
  Users,
  UserCheck,
  Search,
  MessageSquare,
  Star,
  BarChart3,
  Settings,
  Calendar,
  Home,
  DollarSignIcon,
  WrenchIcon,
  FileIcon,
  Package2Icon,
  TrendingUpIcon,
} from "lucide-react";

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "active-repairs", label: "Active Repairs", icon: WrenchIcon },
    { id: "customers", label: "Customer Management", icon: Users },
    { id: "employees", label: "Employee Directory", icon: UserCheck },
    { id: "proformas", label: "Proformas", icon: FileIcon },
    { id: "awaiting-bills", label: "Awaiting Bills", icon: DollarSignIcon },
    { id: "search", label: "Plate Search", icon: Search },
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "communication", label: "Communication Hub", icon: MessageSquare },
    { id: "stock", label: "Stock Management", icon: Package2Icon },
    { id: "marketing", label: "Marketing", icon: TrendingUpIcon },
    { id: "feedback", label: "Customer Feedback", icon: Star },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="w-64 h-screen fixed left-0 top-0 z-40 flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <WrenchIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Garage Manager</h1>
            <p className="text-xs text-gray-400">Professional Edition</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-5 h-5 mr-3 ${
                    isActive ? "text-white" : "text-gray-400"
                  }`}
                />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800 text-center">
        <p className="text-xs text-gray-500">© 2023 Garage Manager Pro</p>
      </div>
    </div>
  );
};

export default Sidebar;