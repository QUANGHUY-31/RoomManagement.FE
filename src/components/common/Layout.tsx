import { Outlet, Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Home,
  LogOut,
  Users,
  FileText,
  Receipt,
} from "lucide-react";

import { logout } from "../../services/authService";
import { getSession } from "../../services/session";

export function Layout() {
  const location = useLocation();

  const isAdmin = getSession()?.role === "Admin";

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  const menus = [
    ...(isAdmin
      ? [
          {
            path: "/dashboard",
            label: "Tổng quan",
            icon: <LayoutDashboard size={20} />,
          },
        ]
      : []),

    {
      path: isAdmin ? "/rooms" : "/my-room",
      label: "Phòng trọ",
      icon: <Home size={20} />,
    },

    ...(isAdmin
      ? [
          {
            path: "/tenants",
            label: "Khách thuê",
            icon: <Users size={20} />,
          },
        ]
      : []),

    {
      path: isAdmin ? "/contracts" : "/my-contract",
      label: "Hợp đồng",
      icon: <FileText size={20} />,
    },

    {
      path: isAdmin ? "/bills" : "/my-bill",
      label: "Hóa đơn",
      icon: <Receipt size={20} />,
    },
  ];

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col">
        <div className="p-6">
          <h1 className="font-semibold text-neutral-900">
            Quản lý phòng trọ
          </h1>
        </div>

        <nav className="p-3 space-y-1 flex flex-col flex-1">
          {menus.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                isActive(item.path)
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}

          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors mt-auto"
          >
            <LogOut size={20} />
            Đăng xuất
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}