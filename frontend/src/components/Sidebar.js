import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./Sidebar.css";

export default function Sidebar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  if (!user) return null;

  const role = user.role;

  const menuItems = {
    Admin: [
      { name: "Dashboard", path: "/dashboard", icon: "📊" },
      { name: "Inventory", path: "/inventory", icon: "🏬" },
      { name: "Manage Products", path: "/products", icon: "📦" },
      { name: "Manage Users", path: "/users", icon: "👥" },
      { name: "Suppliers", path: "/suppliers", icon: "🤝" },
      { name: "System Orders", path: "/orders", icon: "📋" },
    ],
    Manager: [
      { name: "Dashboard", path: "/dashboard", icon: "📊" },
      { name: "Inventory", path: "/inventory", icon: "🏬" },
      { name: "Manage Products", path: "/products", icon: "📦" },
      { name: "Staff Overview", path: "/users", icon: "👥" },
      { name: "Suppliers", path: "/suppliers", icon: "🤝" },
      { name: "Payments", path: "/payments", icon: "💳" },
      { name: "Settings", path: "/settings", icon: "⚙️" },
      { name: "Security", path: "/security", icon: "🛡️" },
    ],
    Staff: [
      { name: "Dashboard",     path: "/staff-dashboard", icon: "🏠" },
      { name: "View Products", path: "/products",         icon: "📦" },
      { name: "New Bill",      path: "/billing",          icon: "🧾" },
      { name: "Order History", path: "/orders",           icon: "📋" },
      { name: "Payments",      path: "/payments",         icon: "💳" },
      { name: "Check Stock",   path: "/inventory",        icon: "🏬" },
    ],
    User: [
      { name: "Shop Products", path: "/user-products", icon: "🛒" },
      { name: "My Orders", path: "/orders", icon: "🛍️" },
      { name: "Billing", path: "/billing", icon: "💳" },
    ],
  };

  const currentMenu = menuItems[role] || [];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span role="img" aria-label="retail">🏪</span> Retail POS
      </div>
      
      <div className="sidebar-user">
        <div className="user-avatar">{user.name?.[0] || "?"}</div>
        <div className="user-info">
          <p className="user-name">{user.name || "Unknown User"}</p>
          <p className="user-role">{user.role || "Guest"}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {currentMenu.map((item) => (
          <Link
            key={item.path + item.name}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-text">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="logout-btn">
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
