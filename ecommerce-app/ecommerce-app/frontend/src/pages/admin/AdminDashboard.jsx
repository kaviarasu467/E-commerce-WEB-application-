import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

const AdminDashboard = () => {
  const location = useLocation();
  const tabs = [
    { path: "/admin", label: "Products", exact: true },
    { path: "/admin/orders", label: "Orders" },
  ];

  const isActive = (tab) => (tab.exact ? location.pathname === tab.path : location.pathname.startsWith(tab.path));

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Admin dashboard</h1>
      <div className="flex gap-2 border-b border-gray-200 mb-6">
        {tabs.map((tab) => (
          <Link
            key={tab.path}
            to={tab.path}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              isActive(tab)
                ? "border-brand-500 text-ink"
                : "border-transparent text-gray-500 hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      <Outlet />
    </div>
  );
};

export default AdminDashboard;
